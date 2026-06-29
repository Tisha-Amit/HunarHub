require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Category = require('../models/Category');
const Entrepreneur = require('../models/Entrepreneur');
const Product = require('../models/Product');
const ServiceRequest = require('../models/ServiceRequest');
const Order = require('../models/Order');
const Review = require('../models/Review');

const connectDB = require('../config/db');

const categories = [
  { name: 'Cobbler', slug: 'cobbler', icon: '👟', description: 'Shoe repair and custom footwear experts', color: '#f59e0b' },
  { name: 'Potter', slug: 'potter', icon: '🏺', description: 'Traditional clay and pottery artisans', color: '#ef4444' },
  { name: 'Tailor', slug: 'tailor', icon: '🧵', description: 'Custom clothing and alterations', color: '#8b5cf6' },
  { name: 'Artisan', slug: 'artisan', icon: '🎨', description: 'Handmade crafts and traditional art', color: '#06b6d4' },
  { name: 'Small Vendor', slug: 'small-vendor', icon: '🛒', description: 'Local vendors and small shops', color: '#10b981' },
];

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Clear all
  await Promise.all([
    User.deleteMany(), Category.deleteMany(), Entrepreneur.deleteMany(),
    Product.deleteMany(), ServiceRequest.deleteMany(), Order.deleteMany(), Review.deleteMany(),
  ]);
  console.log('✅ Cleared existing data');

  // Create categories
  const cats = await Category.insertMany(categories);
  const catMap = {};
  cats.forEach(c => { catMap[c.slug] = c._id; });
  console.log('✅ Categories created');

  // Create users
  const adminUser = await User.create({ name: 'Admin HunarHub', email: 'admin@hunarhub.com', password: 'admin123', role: 'admin', phone: '0300-0000000', location: 'Lahore' });

  const customers = await User.create([
    { name: 'Ayesha Khan', email: 'ayesha@example.com', password: 'password123', role: 'customer', phone: '0301-1111111', location: 'Lahore', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ayesha' },
    { name: 'Bilal Ahmed', email: 'bilal@example.com', password: 'password123', role: 'customer', phone: '0302-2222222', location: 'Karachi', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bilal' },
    { name: 'Sara Malik', email: 'sara@example.com', password: 'password123', role: 'customer', phone: '0303-3333333', location: 'Islamabad', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara' },
    { name: 'Omar Sheikh', email: 'omar@example.com', password: 'password123', role: 'customer', phone: '0304-4444444', location: 'Faisalabad', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Omar' },
    { name: 'Zainab Ali', email: 'zainab@example.com', password: 'password123', role: 'customer', phone: '0305-5555555', location: 'Multan', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zainab' },
  ]);

  const entrepreneurUsers = await User.create([
    { name: 'Muhammad Ramzan', email: 'ramzan@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0321-1234567', location: 'Lahore', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ramzan' },
    { name: 'Fatima Bibi', email: 'fatima@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0322-2345678', location: 'Multan', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fatima' },
    { name: 'Ghulam Nabi', email: 'ghulam@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0323-3456789', location: 'Peshawar', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ghulam' },
    { name: 'Nasreen Akhtar', email: 'nasreen@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0324-4567890', location: 'Karachi', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nasreen' },
    { name: 'Arif Hussain', email: 'arif@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0325-5678901', location: 'Islamabad', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arif' },
    { name: 'Rukhsana Parveen', email: 'rukhsana@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0326-6789012', location: 'Faisalabad', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rukhsana' },
    { name: 'Tahir Mehmood', email: 'tahir@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0327-7890123', location: 'Lahore', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tahir' },
    { name: 'Kiran Bano', email: 'kiran@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0328-8901234', location: 'Rawalpindi', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Kiran' },
    { name: 'Aslam Pottar', email: 'aslam@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0329-9012345', location: 'Multan', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aslam' },
    { name: 'Hina Craftworks', email: 'hina@hunarhub.com', password: 'password123', role: 'entrepreneur', phone: '0330-0123456', location: 'Lahore', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Hina' },
  ]);

  console.log('✅ Users created');

  // Unsplash image IDs for realistic photos
  const entrepreneurData = [
    {
      userId: entrepreneurUsers[0]._id,
      businessName: 'Ramzan Shoe Clinic',
      bio: 'Expert cobbler with 20+ years of experience. Specializing in leather repair, sole replacement, and custom shoe dyeing. Walk-in available daily.',
      skills: ['Leather Repair', 'Sole Replacement', 'Shoe Polishing', 'Custom Dyeing', 'Heel Repair'],
      category: catMap['cobbler'],
      location: 'Lahore, Punjab',
      experience: '20 years',
      isApproved: true,
      rating: 4.8,
      totalReviews: 124,
      totalEarnings: 285000,
      priceRange: { min: 150, max: 2500 },
      bannerImage: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800',
      portfolio: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400'],
    },
    {
      userId: entrepreneurUsers[1]._id,
      businessName: 'Fatima Pottery House',
      bio: 'Traditional kumhar family preserving the art of hand-thrown pottery for 3 generations. We create beautiful clay pots, bowls, and decorative pieces using ancient techniques.',
      skills: ['Hand-thrown Pottery', 'Clay Sculpting', 'Glazing', 'Terracotta Art', 'Custom Orders'],
      category: catMap['potter'],
      location: 'Multan, Punjab',
      experience: '15 years',
      isApproved: true,
      rating: 4.9,
      totalReviews: 89,
      totalEarnings: 178000,
      priceRange: { min: 200, max: 8000 },
      bannerImage: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800',
      portfolio: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=400', 'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=400'],
    },
    {
      userId: entrepreneurUsers[2]._id,
      businessName: 'Nabi Master Tailors',
      bio: 'Expert tailor for shalwar kameez, suits, and formal wear. Specializing in Peshawari embroidery and custom stitching. Same-week delivery available.',
      skills: ['Shalwar Kameez', 'Formal Suits', 'Embroidery', 'Alterations', 'Wedding Wear'],
      category: catMap['tailor'],
      location: 'Peshawar, KPK',
      experience: '18 years',
      isApproved: true,
      rating: 4.7,
      totalReviews: 201,
      totalEarnings: 390000,
      priceRange: { min: 800, max: 15000 },
      bannerImage: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
      portfolio: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'],
    },
    {
      userId: entrepreneurUsers[3]._id,
      businessName: 'Nasreen Handicrafts',
      bio: 'Karachi-based artisan creating handmade bags, cushion covers, and home decor using traditional sindhi embroidery. Each piece tells a story of our heritage.',
      skills: ['Sindhi Embroidery', 'Handmade Bags', 'Home Decor', 'Cushion Covers', 'Wall Art'],
      category: catMap['artisan'],
      location: 'Karachi, Sindh',
      experience: '12 years',
      isApproved: true,
      rating: 4.6,
      totalReviews: 67,
      totalEarnings: 145000,
      priceRange: { min: 500, max: 12000 },
      bannerImage: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800',
      portfolio: ['https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400'],
    },
    {
      userId: entrepreneurUsers[4]._id,
      businessName: 'Arif Fresh Store',
      bio: 'Your neighborhood fresh produce vendor. Daily fresh vegetables, fruits, and dry goods. Organic options available. Home delivery in Islamabad.',
      skills: ['Fresh Produce', 'Dry Goods', 'Organic Items', 'Home Delivery', 'Bulk Orders'],
      category: catMap['small-vendor'],
      location: 'Islamabad',
      experience: '8 years',
      isApproved: true,
      rating: 4.5,
      totalReviews: 45,
      totalEarnings: 98000,
      priceRange: { min: 50, max: 5000 },
      bannerImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
      portfolio: [],
    },
    {
      userId: entrepreneurUsers[5]._id,
      businessName: 'Rukhsana Designer Boutique',
      bio: 'High-end fashion tailor for women. Specializing in bridal wear, party dresses, and custom linen suits. Using premium fabrics.',
      skills: ['Bridal Wear', 'Party Dresses', 'Linen Suits', 'Custom Designs', 'Fabric Sourcing'],
      category: catMap['tailor'],
      location: 'Faisalabad, Punjab',
      experience: '10 years',
      isApproved: true,
      rating: 4.8,
      totalReviews: 112,
      totalEarnings: 520000,
      priceRange: { min: 2000, max: 50000 },
      bannerImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800',
      portfolio: ['https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400'],
    },
    {
      userId: entrepreneurUsers[6]._id,
      businessName: 'Tahir Blue Pottery',
      bio: 'Famous Lahori blue pottery workshop. Handcrafted tiles, vases, and decorative items using the traditional Multani technique passed down for generations.',
      skills: ['Blue Pottery', 'Handpainted Tiles', 'Decorative Vases', 'Custom Murals', 'Restoration'],
      category: catMap['potter'],
      location: 'Lahore, Punjab',
      experience: '25 years',
      isApproved: true,
      rating: 5.0,
      totalReviews: 78,
      totalEarnings: 340000,
      priceRange: { min: 500, max: 25000 },
      bannerImage: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800',
      portfolio: [],
    },
    {
      userId: entrepreneurUsers[7]._id,
      businessName: 'Kiran Leather Works',
      bio: 'Handcrafted leather goods. Custom wallets, belts, bags, and phone cases. Quality Pakistani leather with traditional craftsmanship.',
      skills: ['Leather Wallets', 'Custom Belts', 'Leather Bags', 'Phone Cases', 'Engraving'],
      category: catMap['artisan'],
      location: 'Rawalpindi, Punjab',
      experience: '7 years',
      isApproved: true,
      rating: 4.4,
      totalReviews: 38,
      totalEarnings: 89000,
      priceRange: { min: 800, max: 8000 },
      bannerImage: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800',
      portfolio: [],
    },
    {
      userId: entrepreneurUsers[8]._id,
      businessName: 'Aslam Kumhar Studio',
      bio: 'Award-winning kumhar (potter) creating traditional clay water pots, cooking vessels, and artistic pieces. Using natural clay from Punjab fields.',
      skills: ['Water Pots', 'Cooking Vessels', 'Art Pieces', 'Garden Planters', 'Custom Designs'],
      category: catMap['potter'],
      location: 'Multan, Punjab',
      experience: '30 years',
      isApproved: true,
      rating: 4.9,
      totalReviews: 95,
      totalEarnings: 210000,
      priceRange: { min: 100, max: 5000 },
      bannerImage: 'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=800',
      portfolio: [],
    },
    {
      userId: entrepreneurUsers[9]._id,
      businessName: 'Hina Art Studio',
      bio: 'Traditional mehndi, truck art paintings, and calligraphy. Creating beautiful Pakistani art on canvas, wood, and fabric for events and home decor.',
      skills: ['Truck Art', 'Calligraphy', 'Mehndi Design', 'Canvas Painting', 'Wood Art'],
      category: catMap['artisan'],
      location: 'Lahore, Punjab',
      experience: '9 years',
      isApproved: true,
      rating: 4.7,
      totalReviews: 54,
      totalEarnings: 130000,
      priceRange: { min: 1000, max: 30000 },
      bannerImage: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
      portfolio: [],
    },
  ];

  const entrepreneurs = await Entrepreneur.create(entrepreneurData);
  const eMap = {};
  entrepreneurs.forEach((e, i) => { eMap[i] = e; });
  console.log('✅ Entrepreneurs created');

  // Products
  const products = await Product.create([
    { entrepreneurId: eMap[0]._id, title: 'Full Shoe Repair & Polish', description: 'Complete shoe restoration including sole repair, stitching, and premium polish. Bring your old shoes back to life!', price: 650, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'], category: catMap['cobbler'], stock: 999, tags: ['repair', 'shoe', 'polish'] },
    { entrepreneurId: eMap[0]._id, title: 'Custom Leather Sole Replacement', description: 'High-quality leather sole replacement with double stitching. Fits all shoe types.', price: 1200, images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'], category: catMap['cobbler'], stock: 999, tags: ['sole', 'leather'] },
    { entrepreneurId: eMap[1]._id, title: 'Handmade Clay Water Pot', description: 'Traditional unglazed clay water pot that naturally cools drinking water. Eco-friendly and healthy.', price: 350, images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=500'], category: catMap['potter'], stock: 50, tags: ['clay', 'water pot', 'eco'] },
    { entrepreneurId: eMap[1]._id, title: 'Decorative Terracotta Bowl Set', description: 'Set of 4 hand-thrown terracotta bowls with natural glaze. Perfect for serving or display.', price: 1800, images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=500'], category: catMap['potter'], stock: 20, tags: ['terracotta', 'bowl', 'handmade'] },
    { entrepreneurId: eMap[2]._id, title: 'Custom Shalwar Kameez Stitching', description: 'Premium custom-tailored shalwar kameez. Bring your fabric, we do the rest. 5-7 day delivery.', price: 1500, images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'], category: catMap['tailor'], stock: 999, tags: ['shalwar kameez', 'stitching', 'custom'] },
    { entrepreneurId: eMap[2]._id, title: 'Peshawari Embroidered Kurta', description: 'Ready-made Peshawari-style kurta with traditional embroidery. Sizes S to XXL available.', price: 3500, images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500'], category: catMap['tailor'], stock: 15, tags: ['kurta', 'embroidery', 'peshawari'] },
    { entrepreneurId: eMap[3]._id, title: 'Sindhi Embroidered Tote Bag', description: 'Handmade cotton tote bag with authentic Sindhi mirror-work embroidery. Durable and beautiful.', price: 1200, images: ['https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=500'], category: catMap['artisan'], stock: 30, tags: ['sindhi', 'bag', 'embroidery'] },
    { entrepreneurId: eMap[3]._id, title: 'Handcrafted Cushion Cover (Set of 2)', description: 'Traditional Sindhi embroidered cushion covers. 16x16 inch, fits standard cushions. Vibrant colors.', price: 900, images: ['https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=500'], category: catMap['artisan'], stock: 25, tags: ['cushion', 'home decor', 'sindhi'] },
    { entrepreneurId: eMap[4]._id, title: 'Fresh Vegetable Basket (5kg)', description: 'Freshly sourced seasonal vegetables delivered to your door. Mixed basket with 8-10 varieties.', price: 500, images: ['https://images.unsplash.com/photo-1542838132-92c53300491e?w=500'], category: catMap['small-vendor'], stock: 200, tags: ['vegetables', 'fresh', 'organic'] },
    { entrepreneurId: eMap[5]._id, title: 'Bridal Lehenga Custom Stitching', description: 'Full custom bridal lehenga stitching with embellishments. 2-3 week delivery. Consultations available.', price: 15000, images: ['https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=500'], category: catMap['tailor'], stock: 5, tags: ['bridal', 'lehenga', 'wedding'] },
    { entrepreneurId: eMap[6]._id, title: 'Blue Pottery Decorative Vase', description: 'Authentic Lahori blue pottery vase, hand-painted with floral patterns. 10 inch height.', price: 2500, images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=500'], category: catMap['potter'], stock: 15, tags: ['blue pottery', 'vase', 'lahori'] },
    { entrepreneurId: eMap[7]._id, title: 'Handcrafted Leather Wallet', description: 'Genuine Pakistani leather bifold wallet. RFID protected, 8 card slots, slim design.', price: 1500, images: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500'], category: catMap['artisan'], stock: 40, tags: ['wallet', 'leather', 'handmade'] },
    { entrepreneurId: eMap[8]._id, title: 'Traditional Clay Cooking Pot', description: 'Classic clay handi for slow cooking daal and curries. Gives authentic earthy flavor. 2L size.', price: 450, images: ['https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=500'], category: catMap['potter'], stock: 60, tags: ['handi', 'cooking', 'clay'] },
    { entrepreneurId: eMap[9]._id, title: 'Pakistani Truck Art Canvas Painting', description: 'Vibrant hand-painted truck art on stretched canvas. 18x24 inch. Custom themes on request.', price: 4500, images: ['https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500'], category: catMap['artisan'], stock: 10, tags: ['truck art', 'painting', 'canvas'] },
    { entrepreneurId: eMap[9]._id, title: 'Arabic/Urdu Calligraphy Frame', description: 'Custom calligraphy in Arabic or Urdu. Your chosen text, beautifully framed. 12x16 inch.', price: 2800, images: ['https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500'], category: catMap['artisan'], stock: 20, tags: ['calligraphy', 'urdu', 'arabic', 'custom'] },
  ]);
  console.log('✅ Products created');

  // Service requests
  await ServiceRequest.create([
    { customerId: customers[0]._id, entrepreneurId: eMap[0]._id, description: 'Need heel replacement for my leather boots', scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), budget: 800, status: 'accepted', address: 'Gulberg, Lahore' },
    { customerId: customers[1]._id, entrepreneurId: eMap[2]._id, description: 'I need a custom 3-piece suit for my son wedding', scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), budget: 8000, status: 'pending', address: 'Clifton, Karachi' },
    { customerId: customers[2]._id, entrepreneurId: eMap[1]._id, description: 'Custom clay planters for my garden, need 10 pieces', scheduledDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), budget: 3000, status: 'completed', address: 'F-7, Islamabad' },
    { customerId: customers[3]._id, entrepreneurId: eMap[9]._id, description: 'I want a large truck art mural painted on my restaurant wall', scheduledDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), budget: 25000, status: 'pending', address: 'Canal Road, Faisalabad' },
    { customerId: customers[4]._id, entrepreneurId: eMap[3]._id, description: 'Need 50 embroidered gift bags for my event', scheduledDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), budget: 15000, status: 'accepted', address: 'DHA, Multan' },
  ]);
  console.log('✅ Service requests created');

  // Orders
  const order1 = await Order.create({
    customerId: customers[0]._id,
    items: [{ productId: products[2]._id, title: products[2].title, price: products[2].price, quantity: 2, image: products[2].images[0] }],
    entrepreneurId: eMap[1]._id,
    totalAmount: 700,
    status: 'delivered',
    paymentStatus: 'paid',
    shippingAddress: 'Gulberg, Lahore',
  });

  const order2 = await Order.create({
    customerId: customers[1]._id,
    items: [{ productId: products[6]._id, title: products[6].title, price: products[6].price, quantity: 1, image: products[6].images[0] }],
    entrepreneurId: eMap[3]._id,
    totalAmount: 1200,
    status: 'confirmed',
    paymentStatus: 'paid',
    shippingAddress: 'Clifton, Karachi',
  });
  console.log('✅ Orders created');

  // Reviews
  await Review.create([
    { reviewerId: customers[0]._id, entrepreneurId: eMap[0]._id, rating: 5, comment: 'Excellent work! My shoes look brand new. Very professional service.', type: 'service' },
    { reviewerId: customers[1]._id, entrepreneurId: eMap[0]._id, rating: 4, comment: 'Good quality work, delivered on time. Will come again.', type: 'service' },
    { reviewerId: customers[2]._id, entrepreneurId: eMap[1]._id, rating: 5, comment: 'Beautiful pottery! The clay pots are exactly what I wanted for my garden.', type: 'order', refId: order1._id },
    { reviewerId: customers[3]._id, entrepreneurId: eMap[2]._id, rating: 5, comment: 'Perfect tailoring. The shalwar kameez fits flawlessly!', type: 'service' },
    { reviewerId: customers[4]._id, entrepreneurId: eMap[3]._id, rating: 4, comment: 'Beautiful craftsmanship. The sindhi embroidery is stunning.', type: 'order', refId: order2._id },
    { reviewerId: customers[0]._id, entrepreneurId: eMap[6]._id, rating: 5, comment: 'The blue pottery vase is magnificent! A real piece of art.', type: 'service' },
    { reviewerId: customers[1]._id, entrepreneurId: eMap[9]._id, rating: 5, comment: 'Hina is incredibly talented. The truck art painting is breathtaking!', type: 'service' },
  ]);
  console.log('✅ Reviews created');

  console.log('\n🎉 Seeding complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧 Admin:       admin@hunarhub.com / admin123');
  console.log('📧 Customer:    ayesha@example.com / password123');
  console.log('📧 Entrepreneur: ramzan@hunarhub.com / password123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  process.exit(0);
};

seed().catch(err => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
