import { db } from "@/database";
import { categories } from "@/database/schema";
const categoryNames = [
  "Cars & Vehicles",
  "Comedy",
  "Education",
  "Entertainment",
  "Film & Animation",
  "Gaming",
  "How-to & Style",
  "Music",
  "News & Politics",
  "Nonprofits & Activism",
  "People & Blogs",
  "Pets & Animals",
  "Science & Technology",
  "Sports",
  "Travel & Events",
];

async function main() {
  console.log("Seeding categories...");

    try {
        const values = categoryNames.map((name) => ({
        name,
        description: `Videos related to ${name.toLowerCase()}`,
        }));

        await db.insert(categories).values(values);

    console.log("Categories seeded successfully!");
    // We'll add the database insertion here next.
  } catch (error) {
    console.error("Error seeding categories:", error);
    process.exit(1);
  }
}

main();