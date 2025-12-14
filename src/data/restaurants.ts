import { Restaurant, MenuItem } from '@/types';

// Restaurants data - split by country
export const restaurants: Restaurant[] = [
    // Indian Restaurants
    {
        id: 'rest-1',
        name: 'Spice Garden',
        description: 'Authentic North Indian cuisine with rich flavors and aromatic spices',
        cuisine: 'North Indian',
        rating: 4.5,
        image: '/restaurants/spice-garden.jpg',
        country: 'INDIA',
        address: '123 MG Road, Mumbai',
        deliveryTime: '30-40 mins'
    },
    {
        id: 'rest-2',
        name: 'Dosa Palace',
        description: 'Traditional South Indian delicacies served fresh',
        cuisine: 'South Indian',
        rating: 4.3,
        image: '/restaurants/dosa-palace.jpg',
        country: 'INDIA',
        address: '456 Brigade Road, Bangalore',
        deliveryTime: '25-35 mins'
    },
    {
        id: 'rest-3',
        name: 'Tandoori Nights',
        description: 'Premium tandoor specialties and kebabs',
        cuisine: 'Mughlai',
        rating: 4.7,
        image: '/restaurants/tandoori-nights.jpg',
        country: 'INDIA',
        address: '789 Connaught Place, Delhi',
        deliveryTime: '35-45 mins'
    },
    {
        id: 'rest-4',
        name: 'Curry House',
        description: 'Home-style Indian curries with a modern twist',
        cuisine: 'Indian',
        rating: 4.2,
        image: '/restaurants/curry-house.jpg',
        country: 'INDIA',
        address: '321 Park Street, Kolkata',
        deliveryTime: '30-40 mins'
    },
    // American Restaurants
    {
        id: 'rest-5',
        name: 'The Burger Joint',
        description: 'Gourmet burgers and classic American comfort food',
        cuisine: 'American',
        rating: 4.6,
        image: '/restaurants/burger-joint.jpg',
        country: 'AMERICA',
        address: '555 Broadway, New York',
        deliveryTime: '20-30 mins'
    },
    {
        id: 'rest-6',
        name: 'Pizza Paradise',
        description: 'New York style pizzas and Italian-American favorites',
        cuisine: 'Italian-American',
        rating: 4.4,
        image: '/restaurants/pizza-paradise.jpg',
        country: 'AMERICA',
        address: '888 Sunset Blvd, Los Angeles',
        deliveryTime: '25-35 mins'
    },
    {
        id: 'rest-7',
        name: 'BBQ Smokehouse',
        description: 'Slow-smoked Texas BBQ and Southern specialties',
        cuisine: 'BBQ',
        rating: 4.8,
        image: '/restaurants/bbq-smokehouse.jpg',
        country: 'AMERICA',
        address: '777 Main Street, Austin',
        deliveryTime: '35-45 mins'
    },
    {
        id: 'rest-8',
        name: 'The Diner',
        description: 'Classic American diner with breakfast all day',
        cuisine: 'American',
        rating: 4.1,
        image: '/restaurants/the-diner.jpg',
        country: 'AMERICA',
        address: '222 Michigan Ave, Chicago',
        deliveryTime: '20-25 mins'
    }
];

// Menu items for each restaurant
export const menuItems: MenuItem[] = [
    // Spice Garden (rest-1) - North Indian
    {
        id: 'menu-1-1',
        restaurantId: 'rest-1',
        name: 'Butter Chicken',
        description: 'Tender chicken in creamy tomato sauce',
        price: 350,
        category: 'Main Course',
        image: '/menu/butter-chicken.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-1-2',
        restaurantId: 'rest-1',
        name: 'Paneer Tikka Masala',
        description: 'Grilled cottage cheese in spiced gravy',
        price: 280,
        category: 'Main Course',
        image: '/menu/paneer-tikka.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-1-3',
        restaurantId: 'rest-1',
        name: 'Garlic Naan',
        description: 'Soft bread baked with garlic butter',
        price: 60,
        category: 'Breads',
        image: '/menu/garlic-naan.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-1-4',
        restaurantId: 'rest-1',
        name: 'Biryani',
        description: 'Fragrant basmati rice with aromatic spices',
        price: 320,
        category: 'Rice',
        image: '/menu/biryani.jpg',
        isVeg: false,
        isAvailable: true
    },
    // Dosa Palace (rest-2) - South Indian
    {
        id: 'menu-2-1',
        restaurantId: 'rest-2',
        name: 'Masala Dosa',
        description: 'Crispy crepe with spiced potato filling',
        price: 120,
        category: 'Dosas',
        image: '/menu/masala-dosa.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-2-2',
        restaurantId: 'rest-2',
        name: 'Idli Sambar',
        description: 'Steamed rice cakes with lentil soup',
        price: 80,
        category: 'Breakfast',
        image: '/menu/idli-sambar.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-2-3',
        restaurantId: 'rest-2',
        name: 'Rava Dosa',
        description: 'Crispy semolina crepe',
        price: 100,
        category: 'Dosas',
        image: '/menu/rava-dosa.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-2-4',
        restaurantId: 'rest-2',
        name: 'Filter Coffee',
        description: 'Traditional South Indian coffee',
        price: 40,
        category: 'Beverages',
        image: '/menu/filter-coffee.jpg',
        isVeg: true,
        isAvailable: true
    },
    // Tandoori Nights (rest-3) - Mughlai
    {
        id: 'menu-3-1',
        restaurantId: 'rest-3',
        name: 'Seekh Kebab',
        description: 'Minced lamb kebabs on skewers',
        price: 380,
        category: 'Starters',
        image: '/menu/seekh-kebab.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-3-2',
        restaurantId: 'rest-3',
        name: 'Tandoori Chicken',
        description: 'Whole chicken marinated and grilled',
        price: 450,
        category: 'Main Course',
        image: '/menu/tandoori-chicken.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-3-3',
        restaurantId: 'rest-3',
        name: 'Dal Makhani',
        description: 'Slow-cooked black lentils in cream',
        price: 220,
        category: 'Main Course',
        image: '/menu/dal-makhani.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-3-4',
        restaurantId: 'rest-3',
        name: 'Rumali Roti',
        description: 'Paper-thin tandoor bread',
        price: 40,
        category: 'Breads',
        image: '/menu/rumali-roti.jpg',
        isVeg: true,
        isAvailable: true
    },
    // Curry House (rest-4) - Indian
    {
        id: 'menu-4-1',
        restaurantId: 'rest-4',
        name: 'Chicken Curry',
        description: 'Classic home-style chicken curry',
        price: 260,
        category: 'Main Course',
        image: '/menu/chicken-curry.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-4-2',
        restaurantId: 'rest-4',
        name: 'Aloo Gobi',
        description: 'Potato and cauliflower stir-fry',
        price: 180,
        category: 'Main Course',
        image: '/menu/aloo-gobi.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-4-3',
        restaurantId: 'rest-4',
        name: 'Jeera Rice',
        description: 'Cumin-flavored basmati rice',
        price: 120,
        category: 'Rice',
        image: '/menu/jeera-rice.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-4-4',
        restaurantId: 'rest-4',
        name: 'Raita',
        description: 'Yogurt with cucumber and spices',
        price: 60,
        category: 'Sides',
        image: '/menu/raita.jpg',
        isVeg: true,
        isAvailable: true
    },
    // The Burger Joint (rest-5) - American
    {
        id: 'menu-5-1',
        restaurantId: 'rest-5',
        name: 'Classic Cheeseburger',
        description: 'Beef patty with cheddar and special sauce',
        price: 12.99,
        category: 'Burgers',
        image: '/menu/cheeseburger.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-5-2',
        restaurantId: 'rest-5',
        name: 'Bacon BBQ Burger',
        description: 'Loaded with crispy bacon and BBQ sauce',
        price: 15.99,
        category: 'Burgers',
        image: '/menu/bbq-burger.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-5-3',
        restaurantId: 'rest-5',
        name: 'Veggie Burger',
        description: 'Plant-based patty with fresh veggies',
        price: 11.99,
        category: 'Burgers',
        image: '/menu/veggie-burger.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-5-4',
        restaurantId: 'rest-5',
        name: 'French Fries',
        description: 'Crispy golden fries with sea salt',
        price: 4.99,
        category: 'Sides',
        image: '/menu/french-fries.jpg',
        isVeg: true,
        isAvailable: true
    },
    // Pizza Paradise (rest-6) - Italian-American
    {
        id: 'menu-6-1',
        restaurantId: 'rest-6',
        name: 'Pepperoni Pizza',
        description: 'Classic pepperoni with mozzarella',
        price: 18.99,
        category: 'Pizzas',
        image: '/menu/pepperoni-pizza.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-6-2',
        restaurantId: 'rest-6',
        name: 'Margherita Pizza',
        description: 'Fresh tomatoes, basil, and mozzarella',
        price: 14.99,
        category: 'Pizzas',
        image: '/menu/margherita-pizza.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-6-3',
        restaurantId: 'rest-6',
        name: 'Garlic Breadsticks',
        description: 'Baked with garlic butter and herbs',
        price: 6.99,
        category: 'Sides',
        image: '/menu/garlic-bread.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-6-4',
        restaurantId: 'rest-6',
        name: 'Caesar Salad',
        description: 'Romaine, croutons, parmesan',
        price: 8.99,
        category: 'Salads',
        image: '/menu/caesar-salad.jpg',
        isVeg: true,
        isAvailable: true
    },
    // BBQ Smokehouse (rest-7) - BBQ
    {
        id: 'menu-7-1',
        restaurantId: 'rest-7',
        name: 'Brisket Plate',
        description: '12-hour smoked Texas brisket',
        price: 24.99,
        category: 'BBQ Plates',
        image: '/menu/brisket.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-7-2',
        restaurantId: 'rest-7',
        name: 'Pulled Pork Sandwich',
        description: 'Slow-smoked pork with coleslaw',
        price: 14.99,
        category: 'Sandwiches',
        image: '/menu/pulled-pork.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-7-3',
        restaurantId: 'rest-7',
        name: 'Mac & Cheese',
        description: 'Creamy three-cheese blend',
        price: 7.99,
        category: 'Sides',
        image: '/menu/mac-cheese.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-7-4',
        restaurantId: 'rest-7',
        name: 'Cornbread',
        description: 'Sweet honey cornbread',
        price: 4.99,
        category: 'Sides',
        image: '/menu/cornbread.jpg',
        isVeg: true,
        isAvailable: true
    },
    // The Diner (rest-8) - American
    {
        id: 'menu-8-1',
        restaurantId: 'rest-8',
        name: 'Pancakes',
        description: 'Fluffy buttermilk pancakes with syrup',
        price: 9.99,
        category: 'Breakfast',
        image: '/menu/pancakes.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-8-2',
        restaurantId: 'rest-8',
        name: 'Club Sandwich',
        description: 'Triple-decker with turkey and bacon',
        price: 12.99,
        category: 'Sandwiches',
        image: '/menu/club-sandwich.jpg',
        isVeg: false,
        isAvailable: true
    },
    {
        id: 'menu-8-3',
        restaurantId: 'rest-8',
        name: 'Milkshake',
        description: 'Classic vanilla or chocolate',
        price: 5.99,
        category: 'Beverages',
        image: '/menu/milkshake.jpg',
        isVeg: true,
        isAvailable: true
    },
    {
        id: 'menu-8-4',
        restaurantId: 'rest-8',
        name: 'Apple Pie',
        description: 'Warm apple pie with ice cream',
        price: 7.99,
        category: 'Desserts',
        image: '/menu/apple-pie.jpg',
        isVeg: true,
        isAvailable: true
    }
];

// Helper functions
export const getRestaurantsByCountry = (country: 'INDIA' | 'AMERICA' | 'ALL'): Restaurant[] => {
    if (country === 'ALL') return restaurants;
    return restaurants.filter(r => r.country === country);
};

export const getRestaurantById = (id: string): Restaurant | undefined => {
    return restaurants.find(r => r.id === id);
};

export const getMenuItemsByRestaurant = (restaurantId: string): MenuItem[] => {
    return menuItems.filter(m => m.restaurantId === restaurantId);
};

export const getMenuItemById = (id: string): MenuItem | undefined => {
    return menuItems.find(m => m.id === id);
};
