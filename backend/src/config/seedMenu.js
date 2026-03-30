const Food = require("../models/Food");

function imageUrl(query, sig) {
  return `https://source.unsplash.com/800x600/?${encodeURIComponent(query)}&sig=${sig}`;
}

const starterMenu = [
  {
    name: "Butter Chicken",
    price: 320,
    category: "North Indian",
    description: "Tandoor cooked chicken in rich buttery tomato gravy",
    imageUrl: imageUrl("butter chicken north indian", 1)
  },
  {
    name: "Dal Makhani",
    price: 220,
    category: "North Indian",
    description: "Slow cooked black lentils with cream and mild spices",
    imageUrl: imageUrl("dal makhani", 2)
  },
  {
    name: "Paneer Tikka Masala",
    price: 280,
    category: "North Indian",
    description: "Smoky paneer cubes cooked in spiced onion tomato gravy",
    imageUrl: imageUrl("paneer tikka masala", 3)
  },
  {
    name: "Chole Bhature",
    price: 190,
    category: "North Indian",
    description: "Spiced chickpea curry served with fluffy fried bhature",
    imageUrl: imageUrl("chole bhature", 4)
  },
  {
    name: "Rajma Chawal",
    price: 180,
    category: "North Indian",
    description: "Kidney bean curry served with steamed rice",
    imageUrl: imageUrl("rajma chawal", 5)
  },
  {
    name: "Amritsari Kulcha",
    price: 170,
    category: "North Indian",
    description: "Stuffed kulcha bread with chole and onion salad",
    imageUrl: imageUrl("amritsari kulcha", 6)
  },
  {
    name: "Palak Paneer",
    price: 240,
    category: "North Indian",
    description: "Soft paneer cubes in creamy spinach gravy",
    imageUrl: imageUrl("palak paneer", 7)
  },
  {
    name: "Aloo Paratha",
    price: 140,
    category: "North Indian",
    description: "Whole wheat stuffed paratha served with curd and pickle",
    imageUrl: imageUrl("aloo paratha", 8)
  },
  {
    name: "Kadai Paneer",
    price: 260,
    category: "North Indian",
    description: "Paneer and capsicum tossed in spicy kadai masala",
    imageUrl: imageUrl("kadai paneer", 9)
  },
  {
    name: "Rogan Josh",
    price: 340,
    category: "North Indian",
    description: "Kashmiri style lamb curry with aromatic spices",
    imageUrl: imageUrl("rogan josh", 10)
  },
  {
    name: "Tandoori Chicken",
    price: 300,
    category: "North Indian",
    description: "Yogurt marinated chicken roasted in tandoor oven",
    imageUrl: imageUrl("tandoori chicken", 11)
  },
  {
    name: "Malai Kofta",
    price: 250,
    category: "North Indian",
    description: "Soft kofta dumplings in rich creamy gravy",
    imageUrl: imageUrl("malai kofta", 12)
  },
  {
    name: "Garlic Naan Combo",
    price: 160,
    category: "North Indian",
    description: "Butter garlic naan served with mini dal makhani",
    imageUrl: imageUrl("garlic naan indian", 13)
  },
  {
    name: "Baingan Bharta",
    price: 220,
    category: "North Indian",
    description: "Roasted eggplant mash cooked with onion and tomato",
    imageUrl: imageUrl("baingan bharta", 14)
  },
  {
    name: "Pindi Chana",
    price: 210,
    category: "North Indian",
    description: "Dry spicy chickpea preparation from Punjab",
    imageUrl: imageUrl("pindi chana", 15)
  },
  {
    name: "Dahi Bhalla",
    price: 130,
    category: "North Indian",
    description: "Lentil dumplings topped with yogurt and chutneys",
    imageUrl: imageUrl("dahi bhalla", 16)
  },
  {
    name: "Shahi Paneer",
    price: 270,
    category: "North Indian",
    description: "Royal paneer curry enriched with nuts and cream",
    imageUrl: imageUrl("shahi paneer", 17)
  },
  {
    name: "Lachha Paratha Meal",
    price: 190,
    category: "North Indian",
    description: "Layered paratha with seasonal sabzi and pickle",
    imageUrl: imageUrl("lachha paratha", 18)
  },
  {
    name: "Jeera Rice with Dal",
    price: 180,
    category: "North Indian",
    description: "Cumin flavored rice served with yellow dal",
    imageUrl: imageUrl("jeera rice dal", 19)
  },
  {
    name: "Chicken Changezi",
    price: 330,
    category: "North Indian",
    description: "North Indian chicken curry in rich masala base",
    imageUrl: imageUrl("chicken curry indian", 20)
  },
  {
    name: "Paneer Lababdar",
    price: 285,
    category: "North Indian",
    description: "Paneer in smooth creamy tomato onion gravy",
    imageUrl: imageUrl("paneer lababdar", 21)
  },
  {
    name: "Stuffed Kulcha Plate",
    price: 175,
    category: "North Indian",
    description: "Stuffed kulcha served with chole and mint chutney",
    imageUrl: imageUrl("stuffed kulcha", 22)
  },
  {
    name: "Punjabi Kadhi Chawal",
    price: 200,
    category: "North Indian",
    description: "Tangy yogurt gram flour curry with steamed rice",
    imageUrl: imageUrl("kadhi chawal", 23)
  },
  {
    name: "Bhindi Masala",
    price: 210,
    category: "North Indian",
    description: "Okra stir fry cooked with onion and dry spices",
    imageUrl: imageUrl("bhindi masala", 24)
  },
  {
    name: "Keema Naan Plate",
    price: 260,
    category: "North Indian",
    description: "Minced meat stuffed naan served with onion salad",
    imageUrl: imageUrl("keema naan", 25)
  },
  {
    name: "Masala Dosa",
    price: 140,
    category: "South Indian",
    description: "Crispy dosa filled with potato masala and chutneys",
    imageUrl: imageUrl("masala dosa", 26)
  },
  {
    name: "Mysore Masala Dosa",
    price: 160,
    category: "South Indian",
    description: "Spicy chutney spread dosa with potato filling",
    imageUrl: imageUrl("mysore dosa", 27)
  },
  {
    name: "Idli Sambar",
    price: 120,
    category: "South Indian",
    description: "Steamed rice cakes served with sambar and coconut chutney",
    imageUrl: imageUrl("idli sambar", 28)
  },
  {
    name: "Medu Vada",
    price: 110,
    category: "South Indian",
    description: "Crispy lentil donuts served with chutney and sambar",
    imageUrl: imageUrl("medu vada", 29)
  },
  {
    name: "Uttapam",
    price: 145,
    category: "South Indian",
    description: "Thick dosa topped with onion, tomato and chilies",
    imageUrl: imageUrl("uttapam", 30)
  },
  {
    name: "Podi Idli",
    price: 135,
    category: "South Indian",
    description: "Mini idlis tossed in spicy gunpowder and ghee",
    imageUrl: imageUrl("podi idli", 31)
  },
  {
    name: "Ven Pongal",
    price: 150,
    category: "South Indian",
    description: "Comforting rice lentil dish tempered with pepper and ghee",
    imageUrl: imageUrl("ven pongal", 32)
  },
  {
    name: "Lemon Rice",
    price: 130,
    category: "South Indian",
    description: "Tangy turmeric flavored rice with peanuts and curry leaves",
    imageUrl: imageUrl("lemon rice south indian", 33)
  },
  {
    name: "Curd Rice",
    price: 120,
    category: "South Indian",
    description: "Cooling yogurt rice with mustard and curry leaf tempering",
    imageUrl: imageUrl("curd rice", 34)
  },
  {
    name: "Tomato Rice",
    price: 135,
    category: "South Indian",
    description: "Spiced tomato rice with fresh herbs",
    imageUrl: imageUrl("tomato rice", 35)
  },
  {
    name: "Bisi Bele Bath",
    price: 165,
    category: "South Indian",
    description: "Karnataka style rice lentil meal with vegetables",
    imageUrl: imageUrl("bisi bele bath", 36)
  },
  {
    name: "Andhra Chicken Curry",
    price: 290,
    category: "South Indian",
    description: "Hot and spicy Andhra style chicken curry",
    imageUrl: imageUrl("andhra chicken curry", 37)
  },
  {
    name: "Chettinad Chicken",
    price: 310,
    category: "South Indian",
    description: "Peppery chicken curry with roasted chettinad spices",
    imageUrl: imageUrl("chettinad chicken", 38)
  },
  {
    name: "Kerala Parotta and Curry",
    price: 240,
    category: "South Indian",
    description: "Layered parotta served with spicy curry",
    imageUrl: imageUrl("kerala parotta", 39)
  },
  {
    name: "Appam with Stew",
    price: 220,
    category: "South Indian",
    description: "Soft lacy appam served with vegetable coconut stew",
    imageUrl: imageUrl("appam stew", 40)
  },
  {
    name: "Malabar Fish Curry",
    price: 320,
    category: "South Indian",
    description: "Coastal fish curry with coconut and tamarind",
    imageUrl: imageUrl("malabar fish curry", 41)
  },
  {
    name: "Rasam Rice",
    price: 130,
    category: "South Indian",
    description: "Peppery tamarind broth mixed with rice",
    imageUrl: imageUrl("rasam rice", 42)
  },
  {
    name: "Sambar Rice",
    price: 140,
    category: "South Indian",
    description: "Hearty rice and lentil sambar one pot meal",
    imageUrl: imageUrl("sambar rice", 43)
  },
  {
    name: "Rava Dosa",
    price: 155,
    category: "South Indian",
    description: "Thin crispy semolina dosa with chutneys",
    imageUrl: imageUrl("rava dosa", 44)
  },
  {
    name: "Neer Dosa",
    price: 150,
    category: "South Indian",
    description: "Soft rice crepes from coastal Karnataka",
    imageUrl: imageUrl("neer dosa", 45)
  },
  {
    name: "Ghee Roast Dosa",
    price: 170,
    category: "South Indian",
    description: "Golden crispy dosa roasted in aromatic ghee",
    imageUrl: imageUrl("ghee roast dosa", 46)
  },
  {
    name: "Kara Kuzhambu Meal",
    price: 210,
    category: "South Indian",
    description: "Spicy tamarind gravy served with rice and poriyal",
    imageUrl: imageUrl("kara kuzhambu", 47)
  },
  {
    name: "Avial with Rice",
    price: 205,
    category: "South Indian",
    description: "Mixed vegetable coconut curry served with rice",
    imageUrl: imageUrl("avial kerala", 48)
  },
  {
    name: "Coconut Rice",
    price: 145,
    category: "South Indian",
    description: "Fragrant rice with fresh coconut tempering",
    imageUrl: imageUrl("coconut rice south indian", 49)
  },
  {
    name: "Hyderabadi Veg Biryani",
    price: 250,
    category: "South Indian",
    description: "Layered vegetable biryani with saffron and mint",
    imageUrl: imageUrl("hyderabadi veg biryani", 50)
  }
];

async function seedMenuIfEmpty() {
  const operations = starterMenu.map((item) => ({
    updateOne: {
      filter: { name: item.name },
      update: { $set: item },
      upsert: true
    }
  }));

  await Food.bulkWrite(operations);

  const count = await Food.countDocuments();
  console.log(`Menu seed complete. Current items in MongoDB: ${count}`);
}

module.exports = seedMenuIfEmpty;
