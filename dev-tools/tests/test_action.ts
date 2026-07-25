import { fetchMonthStatus } from '../../src/app/actions/booking';

async function test() {
  try {
    console.log("Testing fetchMonthStatus...");
    const result = await fetchMonthStatus(2026, 7);
    console.log("Result keys:", Object.keys(result).length);
  } catch (error) {
    console.error("Caught error:", error);
  }
}

test();
