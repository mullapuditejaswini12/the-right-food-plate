/* eslint-disable react-hooks/purity */
"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial, Environment, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

function GlassSphere() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.1;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
      <mesh ref={meshRef} scale={2.2}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          thickness={0.5}
          chromaticAberration={0.2}
          anisotropy={0.3}
          distortion={0.2}
          distortionScale={0.3}
          temporalDistortion={0.1}
          roughness={0.05}
          ior={1.5}
          color="#e8f5e9"
          transmission={0.95}
        />
      </mesh>
    </Float>
  );
}

function OrganicBlob({ position, color, scale = 1 }: { position: [number, number, number]; color: string; scale?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.15;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1.2}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <sphereGeometry args={[0.4, 32, 32]} />
        <MeshDistortMaterial
          color={color}
          speed={2}
          distort={0.4}
          radius={1}
          transparent
          opacity={0.7}
        />
      </mesh>
    </Float>
  );
}

function Particles() {
  const count = 80;
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      scales[i] = Math.random() * 0.05 + 0.01;
    }
    return { positions, scales };
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      dummy.position.set(
        particles.positions[i * 3] + Math.sin(time * 0.5 + i) * 0.3,
        particles.positions[i * 3 + 1] + Math.cos(time * 0.3 + i) * 0.4,
        particles.positions[i * 3 + 2]
      );
      dummy.scale.setScalar(particles.scales[i]);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial color="#1E8E5A" transparent opacity={0.4} />
    </instancedMesh>
  );
}

function DNAStrand() {
  const groupRef = useRef<THREE.Group>(null);
  const points = useMemo(() => {
    const pts: { pos1: THREE.Vector3; pos2: THREE.Vector3 }[] = [];
    for (let i = 0; i < 20; i++) {
      const t = i * 0.4;
      pts.push({
        pos1: new THREE.Vector3(Math.cos(t) * 0.5, t * 0.15 - 1.5, Math.sin(t) * 0.5),
        pos2: new THREE.Vector3(Math.cos(t + Math.PI) * 0.5, t * 0.15 - 1.5, Math.sin(t + Math.PI) * 0.5),
      });
    }
    return pts;
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <Float speed={1.2} floatIntensity={0.6}>
      <group ref={groupRef} position={[1.5, 0, -1]} scale={0.8}>
        {points.map((p, i) => (
          <group key={i}>
            <mesh position={p.pos1}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#FFD166" transparent opacity={0.8} />
            </mesh>
            <mesh position={p.pos2}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#1E8E5A" transparent opacity={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    </Float>
  );
}

function MouseParallax() {
  const groupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  useFrame((state) => {
    if (groupRef.current) {
      const x = (state.pointer.x * viewport.width) / 40;
      const y = (state.pointer.y * viewport.height) / 40;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, x * 0.2, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -y * 0.2, 0.05);
    }
  });

  return (
    <group ref={groupRef}>
      <GlassSphere />
      <OrganicBlob position={[-1.8, 1.2, -0.5]} color="#1E8E5A" scale={0.7} />
      <OrganicBlob position={[2.0, -1.0, 0.5]} color="#FFD166" scale={0.5} />
      <OrganicBlob position={[-1.5, -1.5, -1]} color="#2AAE6E" scale={0.4} />
      <DNAStrand />
      <Particles />
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} color="#ffffff" />
        <pointLight position={[-5, 3, -3]} intensity={0.6} color="#1E8E5A" />
        <pointLight position={[3, -3, 3]} intensity={0.4} color="#FFD166" />
        <MouseParallax />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
