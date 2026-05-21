const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const pinsData = [
  {
    title: "Quiet Morning in Kyoto",
    description: "Walking through the historic streets of Gion, Kyoto during sunrise. The air is fresh, and the wooden machiya houses stand silent.",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://traveljapan.org/kyoto",
    category: "Travel"
  },
  {
    title: "Japandi Style Living Room",
    description: "Clean lines, natural oak elements, and a serene cream palette. Perfect blend of Japanese minimalism and Scandinavian warmth.",
    imageUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://interiordesign.com/japandi-living-room",
    category: "Interior Design"
  },
  {
    title: "Mist Over the Lake",
    description: "A misty, calm morning in the Swiss Alps. The glassy water perfectly reflects the pine trees and distant peaks.",
    imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://unsplash.com",
    category: "Nature"
  },
  {
    title: "Abstract Terracotta Shapes",
    description: "Earth tone canvas with organic shapes and gold leaf accents. Perfect modern boho decor inspiration.",
    imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://artgallery.net",
    category: "Art"
  },
  {
    title: "Cozy Bedroom Nook",
    description: "Chasing that perfect warm lighting. Linen sheets, floating shelves, and an abundance of green houseplants.",
    imageUrl: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://pinterest.com",
    category: "Interior Design"
  },
  {
    title: "Road Trip Through Zion",
    description: "Driving down the iconic red paved roads of Zion National Park, Utah. Majestic sandstone walls rising on both sides.",
    imageUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://nps.gov/zion",
    category: "Travel"
  },
  {
    title: "Minimalist Desk Setup",
    description: "Minimal workflow organization. Ultrawide monitor, mechanical keyboard, wooden desk mat, and smart desk lighting.",
    imageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://setupinspiration.com",
    category: "Minimalism"
  },
  {
    title: "Ethereal Pastel Skies",
    description: "Cotton candy clouds over the ocean at sunset. A dreamy gradient of violet, peach, and baby blue.",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "",
    category: "Nature"
  },
  {
    title: "Digital Art: Neon Cyberpunk Alleyway",
    description: "Fusing rain-slicked asphalt with neon reflections. Conceptual art representing a futuristic Tokyo night scene.",
    imageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://behance.net",
    category: "Art"
  },
  {
    title: "The Perfect Espresso Pull",
    description: "Getting the grind size and extraction parameters just right. Look at that rich, golden crema pouring down.",
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://coffeelovers.com",
    category: "Aesthetics"
  },
  {
    title: "Exploring Secret Lagoons",
    description: "Kayaking through the limestone cliffs of El Nido, Palawan. Turquoise waters that feel like a dream.",
    imageUrl: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "https://philippines.travel",
    category: "Travel"
  },
  {
    title: "Linen Moodboard",
    description: "Textural elements of neutral fabrics, dried flowers, and beige plaster. Tactile design inspo.",
    imageUrl: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&auto=format&fit=crop&q=80",
    destinationUrl: "",
    category: "Minimalism"
  }
];

async function main() {
  console.log('Start seeding...');

  // Clean old database records
  await prisma.comment.deleteMany({});
  await prisma.like.deleteMany({});
  await prisma.save.deleteMany({});
  await prisma.pin.deleteMany({});
  await prisma.user.deleteMany({});

  // Create Users
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const creator = await prisma.user.create({
    data: {
      username: 'alex_creator',
      email: 'alex@pinspire.com',
      password: hashedPassword,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Visual designer & travel enthusiast. Sharing daily architectural aesthetics, minimalist setups, and mood boards.',
    }
  });

  const lover = await prisma.user.create({
    data: {
      username: 'pin_lover',
      email: 'lover@pinspire.com',
      password: hashedPassword,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      bio: 'Just here to gather ideas for my dream home and travel bucket lists.',
    }
  });

  console.log(`Created users: ${creator.username} & ${lover.username}`);

  // Create Pins
  const pins = [];
  for (const pinData of pinsData) {
    const pin = await prisma.pin.create({
      data: {
        ...pinData,
        creatorId: creator.id
      }
    });
    pins.push(pin);
  }
  console.log(`Created ${pins.length} pins.`);

  // Create Likes
  await prisma.like.create({
    data: {
      userId: lover.id,
      pinId: pins[0].id
    }
  });
  await prisma.like.create({
    data: {
      userId: lover.id,
      pinId: pins[1].id
    }
  });

  // Create Comments
  await prisma.comment.create({
    data: {
      content: "This looks so peaceful! Adding Gion to my itinerary.",
      userId: lover.id,
      pinId: pins[0].id
    }
  });
  await prisma.comment.create({
    data: {
      content: "Where did you get that wooden shelf?",
      userId: lover.id,
      pinId: pins[1].id
    }
  });

  // Create Saves
  await prisma.save.create({
    data: {
      userId: lover.id,
      pinId: pins[0].id
    }
  });
  await prisma.save.create({
    data: {
      userId: lover.id,
      pinId: pins[1].id
    }
  });
  await prisma.save.create({
    data: {
      userId: lover.id,
      pinId: pins[2].id
    }
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
