export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: "lower-blood-sugar-naturally",
    title: "10 Foods That Naturally Lower Blood Sugar Levels",
    excerpt: "Discover science-backed foods that help manage blood glucose levels effectively without medication dependency.",
    content: "Managing blood sugar is crucial for overall health. Incorporating the right foods can make a significant difference. Here are 10 science-backed foods that naturally help lower and stabilize blood glucose levels:\n\n1. Cinnamon\n2. Fenugreek Seeds\n3. Bitter Gourd (Karela)\n4. Chia Seeds\n5. Apple Cider Vinegar\n6. Leafy Greens\n7. Berries\n8. Nuts and Seeds\n9. Garlic\n10. Whole Grains\n\nAlways consult with your clinical dietitian before making drastic dietary changes.",
    category: "Diabetes",
    readTime: "5 min read",
    date: "Jun 28, 2026",
    image: "/images/blog/diabetes_1783273744942.png",
  },
  {
    slug: "pcos-diet-blueprint",
    title: "The PCOS Diet Blueprint: What to Eat & Avoid",
    excerpt: "A comprehensive guide to managing PCOS symptoms through strategic nutrition and hormone-balancing foods.",
    content: "Polycystic Ovary Syndrome (PCOS) is deeply linked to insulin resistance and inflammation. A targeted diet can dramatically improve symptoms.\n\n**Foods to Include:**\n- High-fiber vegetables (Broccoli, Cauliflower)\n- Lean proteins (Fish, Tofu, Chicken)\n- Anti-inflammatory spices (Turmeric, Cinnamon)\n- Healthy fats (Avocado, Walnuts)\n\n**Foods to Avoid:**\n- Refined carbohydrates (White bread, Pastries)\n- Sugary beverages\n- Processed meats\n- Excess dairy (for some individuals)\n\nBy focusing on low-glycemic, anti-inflammatory foods, you can naturally balance your hormones.",
    category: "PCOS",
    readTime: "7 min read",
    date: "Jun 22, 2026",
    image: "/images/blog/pcos_1783273755376.png",
  },
  {
    slug: "healthy-indian-breakfast-under-300",
    title: "Healthy Indian Breakfast Ideas Under 300 Calories",
    excerpt: "Start your day right with these nutritious and delicious Indian breakfast options that keep you energized.",
    content: "Breakfast is the most important meal of the day, but traditional Indian breakfasts can sometimes be calorie-dense. Here are some healthy, low-calorie alternatives that don't compromise on taste:\n\n1. **Oats Idli:** A fiber-rich twist on the classic, paired with coconut chutney.\n2. **Moong Dal Chilla:** Packed with plant-based protein, cooked with minimal oil.\n3. **Poha with Veggies:** Flattened rice cooked with turmeric, peanuts, and abundant vegetables.\n4. **Ragi Dosa:** Calcium-rich and low-glycemic, perfect for sustained energy.\n\nKeep portion sizes in check and avoid deep-frying to maintain the calorie count.",
    category: "Recipes",
    readTime: "4 min read",
    date: "Jun 15, 2026",
    image: "/images/blog/recipes_1783273794869.png",
  },
  {
    slug: "sustainable-weight-loss-30-day-plan",
    title: "Sustainable Weight Loss: A Realistic 30-Day Plan",
    excerpt: "Learn how to build sustainable habits that lead to long-term weight loss success without crash dieting.",
    content: "Crash diets lead to crash results. True weight loss comes from sustainable, long-term habit building. Over the next 30 days, focus on these core principles:\n\n- **Hydration:** Drink 2.5-3 liters of water daily.\n- **Protein First:** Ensure every meal has a solid protein source to keep you full.\n- **Movement:** Commit to 30 minutes of intentional movement daily (walking, yoga, or gym).\n- **Sleep:** Prioritize 7-8 hours of quality sleep to regulate metabolism hormones.\n\nRemember, the goal is progress, not perfection.",
    category: "Weight Loss",
    readTime: "6 min read",
    date: "Jul 02, 2026",
    image: "/images/blog/weight_loss_1783273734811.png",
  },
  {
    slug: "essential-nutrients-pregnancy",
    title: "Essential Nutrients for a Healthy Pregnancy",
    excerpt: "A trimester-by-trimester guide to the most important vitamins and minerals for you and your baby.",
    content: "Pregnancy increases your body's demand for specific nutrients. Ensure you are getting enough of these critical vitamins and minerals:\n\n- **Folate (Folic Acid):** Crucial for neural tube development. Found in dark leafy greens and fortified grains.\n- **Iron:** Supports increased blood volume. Found in lean meats, spinach, and beans. (Pair with Vitamin C for better absorption).\n- **Calcium:** Builds your baby's bones. Found in dairy, fortified plant milks, and almonds.\n- **DHA (Omega-3):** Essential for brain and eye development. Found in low-mercury fish and walnuts.\n\nAlways consult your obstetrician and clinical dietitian for a personalized prenatal plan.",
    category: "Pregnancy",
    readTime: "8 min read",
    date: "May 14, 2026",
    image: "/images/blog/pregnancy_1783273774999.png",
  },
  {
    slug: "top-5-omega-3-foods-heart-health",
    title: "Top 5 Omega-3 Rich Foods for Heart Health",
    excerpt: "Protect your cardiovascular system by incorporating these delicious heart-healthy ingredients into your meals.",
    content: "Omega-3 fatty acids are essential fats that your body cannot produce on its own. They are vital for reducing inflammation and protecting heart health. Here are the top 5 sources:\n\n1. **Fatty Fish:** Salmon, mackerel, and sardines are the most potent sources of EPA and DHA.\n2. **Chia Seeds:** Tiny but mighty, packed with plant-based ALA omega-3s.\n3. **Walnuts:** The ultimate heart-healthy snack, perfect for oatmeal or salads.\n4. **Flaxseeds:** Grind them up to unlock their omega-3 benefits.\n5. **Soybeans (Edamame):** A great source of both protein and omega-3s.\n\nAim for at least two servings of omega-3 rich foods per week.",
    category: "Heart Health",
    readTime: "4 min read",
    date: "Apr 11, 2026",
    image: "/images/blog/heart_health_1783273785108.png",
  },
  {
    slug: "understanding-probiotics-vs-prebiotics",
    title: "Understanding Probiotics vs Prebiotics",
    excerpt: "Demystify gut health and learn exactly what your microbiome needs to flourish and improve digestion.",
    content: "Gut health is a trending topic, but the terms can be confusing. What is the difference between probiotics and prebiotics?\n\n- **Probiotics:** These are the *live beneficial bacteria* themselves. You can find them in fermented foods like yogurt, kefir, kombucha, sauerkraut, and kimchi. They add to the population of good bacteria in your gut.\n- **Prebiotics:** This is the *food* for the bacteria. Prebiotics are types of dietary fiber that humans cannot digest, but the good bacteria in your gut can. Sources include garlic, onions, bananas, oats, and apples.\n\nFor a truly healthy microbiome, you need both. Think of probiotics as the seeds and prebiotics as the fertilizer.",
    category: "Gut Health",
    readTime: "5 min read",
    date: "Mar 09, 2026",
    image: "/images/blog/gut_health_1783273804567.png",
  },
];
