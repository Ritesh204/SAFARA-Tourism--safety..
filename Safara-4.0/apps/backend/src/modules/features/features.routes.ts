// Features Routes - Trip Planning, Recommendations, Agencies, etc.
import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// ============= TRIP PLANNER =============

// Create Trip Planner
router.post('/trip-planners', async (req: Request, res: Response) => {
  try {
    const { userId, destination, startDate, endDate, title, description, dailyBudget, groupSize, travelStyle, pace, activities, notes } = req.body;
    
    if (!userId || !destination || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const planner = await prisma.tripPlanner.create({
      data: {
        userId,
        destination,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        title: title || destination,
        description,
        dailyBudget: dailyBudget ? parseFloat(dailyBudget) : null,
        groupSize: groupSize ? parseInt(groupSize) : null,
        travelStyle,
        pace,
        activities: activities ? JSON.stringify(activities) : null,
        notes,
      },
    });

    return res.status(201).json({ success: true, tripPlanner: planner });
  } catch (err: any) {
    console.error('Error creating trip planner:', err);
    return res.status(500).json({ error: 'Failed to create trip planner' });
  }
});

// Get Trip Planners for User
router.get('/trip-planners/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const planners = await prisma.tripPlanner.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(planners);
  } catch (err: any) {
    console.error('Error fetching trip planners:', err);
    return res.status(500).json({ error: 'Failed to fetch trip planners' });
  }
});

// Update Trip Planner
router.put('/trip-planners/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const planner = await prisma.tripPlanner.update({
      where: { id },
      data: {
        ...updates,
        activities: updates.activities ? JSON.stringify(updates.activities) : undefined,
      },
    });

    return res.json({ success: true, tripPlanner: planner });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update trip planner' });
  }
});

// ============= ITINERARY VIEW =============

// Create/Update Itinerary View
router.post('/itinerary-views', async (req: Request, res: Response) => {
  try {
    const { userId, tripId, dayNumber, date, activities, meals, accommodation, notes } = req.body;
    
    if (!userId || !tripId || !dayNumber) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const itinerary = await prisma.itineraryView.create({
      data: {
        userId,
        tripId,
        dayNumber: parseInt(dayNumber),
        date: new Date(date),
        activities: activities ? JSON.stringify(activities) : '[]',
        meals: meals ? JSON.stringify(meals) : null,
        accommodation,
        notes,
      },
    });

    return res.status(201).json({ success: true, itinerary });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to create itinerary view' });
  }
});

// Get Itinerary for Trip
router.get('/itinerary-views/:tripId', async (req: Request, res: Response) => {
  try {
    const { tripId } = req.params;
    const itineraries = await prisma.itineraryView.findMany({
      where: { tripId },
      orderBy: { dayNumber: 'asc' },
    });
    return res.json(itineraries);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch itineraries' });
  }
});

// ============= RECOMMENDATIONS =============

// Create Recommendation
router.post('/recommendations', async (req: Request, res: Response) => {
  try {
    const { userId, destination, category, name, description, address, rating, estimatedCost, source } = req.body;
    
    if (!userId || !destination || !category || !name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const recommendation = await prisma.recommendation.create({
      data: {
        userId,
        destination,
        category,
        name,
        description,
        address,
        rating: rating ? parseFloat(rating) : null,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : null,
        source: source || 'community',
      },
    });

    return res.status(201).json({ success: true, recommendation });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to create recommendation' });
  }
});

// Get Recommendations for Destination
router.get('/recommendations/:destination', async (req: Request, res: Response) => {
  try {
    const { destination } = req.params;
    const { category } = req.query;

    const recommendations = await prisma.recommendation.findMany({
      where: {
        destination,
        ...(category && { category: category as string }),
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(recommendations);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

// Save Recommendation
router.put('/recommendations/:id/save', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const recommendation = await prisma.recommendation.update({
      where: { id },
      data: { saved: true },
    });
    return res.json({ success: true, recommendation });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to save recommendation' });
  }
});

// ============= TRAVEL AGENCIES =============

// Get All Agencies
router.get('/agencies', async (req: Request, res: Response) => {
  try {
    const { city, state, specialization } = req.query;

    const agencies = await prisma.travelAgency.findMany({
      where: {
        ...(city && { city: city as string }),
        ...(state && { state: state as string }),
        ...(specialization && { specialization: specialization as string }),
      },
      orderBy: { rating: 'desc' },
      take: 50,
    });

    return res.json(agencies);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch agencies' });
  }
});

// Get Agency Details
router.get('/agencies/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const agency = await prisma.travelAgency.findUnique({
      where: { id },
    });

    if (!agency) {
      return res.status(404).json({ error: 'Agency not found' });
    }

    return res.json(agency);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch agency' });
  }
});

// Record Agency Interaction
router.post('/agency-interactions', async (req: Request, res: Response) => {
  try {
    const { userId, agencyId, action, notes } = req.body;

    if (!userId || !agencyId || !action) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const interaction = await prisma.agencyInteraction.create({
      data: {
        userId,
        agencyId,
        action,
        notes,
      },
    });

    return res.status(201).json({ success: true, interaction });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to record interaction' });
  }
});

// Get User's Agency Interactions
router.get('/agency-interactions/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const interactions = await prisma.agencyInteraction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(interactions);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch interactions' });
  }
});

// ============= HELPER: Seed Agencies (Development) =============

// Seed sample agencies (only for development)
router.post('/agencies/seed', async (req: Request, res: Response) => {
  try {
    const agencies = [
      {
        name: 'Adventure Treks',
        description: 'Specializing in adventure travel and trekking',
        city: 'Jaipur',
        state: 'Rajasthan',
        phone: '+91-9876543210',
        email: 'info@adventuretreks.com',
        rating: 4.5,
        reviews: 120,
        specialization: 'adventure',
        services: JSON.stringify(['trekking', 'camping', 'rock climbing']),
      },
      {
        name: 'Luxury Getaways',
        description: 'Premium luxury travel experiences',
        city: 'Goa',
        state: 'Goa',
        phone: '+91-9876543211',
        email: 'info@luxurygetaways.com',
        rating: 4.8,
        reviews: 95,
        specialization: 'luxury',
        services: JSON.stringify(['hotels', 'resorts', 'private tours']),
      },
      {
        name: 'Budget Travels',
        description: 'Affordable travel packages',
        city: 'Delhi',
        state: 'Delhi',
        phone: '+91-9876543212',
        email: 'info@budgeltravels.com',
        rating: 4.2,
        reviews: 250,
        specialization: 'budget',
        services: JSON.stringify(['hostels', 'budget tours', 'transport']),
      },
    ];

    for (const agency of agencies) {
      await prisma.travelAgency.create({ data: agency as any });
    }

    return res.json({ success: true, message: 'Agencies seeded successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to seed agencies' });
  }
});

export { router };
