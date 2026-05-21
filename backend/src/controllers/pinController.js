const prisma = require('../db');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

// Helper to optionally get user ID from Authorization header
const getOptionalUserId = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      return decoded.id;
    } catch (e) {
      return null;
    }
  }
  return null;
};

// Get all pins (feed) with optional search & category filters
const getPins = async (req, res) => {
  try {
    const { search, category } = req.query;
    
    const where = {};
    
    if (category && category !== 'All') {
      where.category = {
        equals: category,
      };
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { category: { contains: search } }
      ];
    }

    const pins = await prisma.pin.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        },
        _count: {
          select: {
            likes: true,
            saves: true,
            comments: true
          }
        }
      }
    });

    res.status(200).json(pins);
  } catch (error) {
    console.error('Get pins error:', error);
    res.status(500).json({ message: 'Error retrieving pins.' });
  }
};

// Get individual pin details by ID
const getPinById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getOptionalUserId(req);

    const pin = await prisma.pin.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
            bio: true
          }
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: {
            likes: true,
            saves: true
          }
        }
      }
    });

    if (!pin) {
      return res.status(404).json({ message: 'Pin not found.' });
    }

    // Check if the current requesting user has liked or saved this pin
    let hasLiked = false;
    let hasSaved = false;

    if (userId) {
      const like = await prisma.like.findUnique({
        where: {
          userId_pinId: { userId, pinId: id }
        }
      });
      hasLiked = !!like;

      const save = await prisma.save.findUnique({
        where: {
          userId_pinId: { userId, pinId: id }
        }
      });
      hasSaved = !!save;
    }

    res.status(200).json({
      ...pin,
      hasLiked,
      hasSaved
    });
  } catch (error) {
    console.error('Get pin details error:', error);
    res.status(500).json({ message: 'Error retrieving pin details.' });
  }
};

// Create a new pin
const createPin = async (req, res) => {
  try {
    const { title, description, destinationUrl, category } = req.body;
    const creatorId = req.user.id;

    if (!title) {
      return res.status(400).json({ message: 'Title is required.' });
    }

    let imageUrl = '';

    // If file is uploaded via multer
    if (req.file) {
      // Build static file URL (e.g. /uploads/filename.jpg)
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.imageUrl) {
      // Fallback for external image URL
      imageUrl = req.body.imageUrl;
    } else {
      return res.status(400).json({ message: 'Please upload an image or provide an image URL.' });
    }

    const pin = await prisma.pin.create({
      data: {
        title,
        description,
        imageUrl,
        destinationUrl,
        category: category || 'Other',
        creatorId
      },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });

    res.status(201).json(pin);
  } catch (error) {
    console.error('Create pin error:', error);
    res.status(500).json({ message: 'Error creating pin.' });
  }
};

// Like / Unlike a pin
const toggleLikePin = async (req, res) => {
  try {
    const { id } = req.params; // pinId
    const userId = req.user.id;

    const pin = await prisma.pin.findUnique({ where: { id } });
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found.' });
    }

    // Check if like exists
    const existingLike = await prisma.like.findUnique({
      where: {
        userId_pinId: { userId, pinId: id }
      }
    });

    if (existingLike) {
      // Unlike
      await prisma.like.delete({
        where: {
          userId_pinId: { userId, pinId: id }
        }
      });
      return res.status(200).json({ liked: false, message: 'Unliked pin.' });
    } else {
      // Like
      await prisma.like.create({
        data: {
          userId,
          pinId: id
        }
      });
      return res.status(200).json({ liked: true, message: 'Liked pin.' });
    }
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ message: 'Error updating like status.' });
  }
};

// Comment on a pin
const commentOnPin = async (req, res) => {
  try {
    const { id } = req.params; // pinId
    const { content } = req.body;
    const userId = req.user.id;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Comment content cannot be empty.' });
    }

    const pin = await prisma.pin.findUnique({ where: { id } });
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found.' });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        userId,
        pinId: id
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({ message: 'Error posting comment.' });
  }
};

// Save / Unsave a pin to board/profile
const toggleSavePin = async (req, res) => {
  try {
    const { id } = req.params; // pinId
    const userId = req.user.id;

    const pin = await prisma.pin.findUnique({ where: { id } });
    if (!pin) {
      return res.status(404).json({ message: 'Pin not found.' });
    }

    // Check if save exists
    const existingSave = await prisma.save.findUnique({
      where: {
        userId_pinId: { userId, pinId: id }
      }
    });

    if (existingSave) {
      // Unsave
      await prisma.save.delete({
        where: {
          userId_pinId: { userId, pinId: id }
        }
      });
      return res.status(200).json({ saved: false, message: 'Removed from saved boards.' });
    } else {
      // Save
      await prisma.save.create({
        data: {
          userId,
          pinId: id
        }
      });
      return res.status(200).json({ saved: true, message: 'Saved to boards.' });
    }
  } catch (error) {
    console.error('Toggle save error:', error);
    res.status(500).json({ message: 'Error updating save status.' });
  }
};

// Get user profile details and their pins (Created vs Saved)
const getUserProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        id: true,
        username: true,
        avatar: true,
        bio: true,
        createdAt: true,
        _count: {
          select: {
            pins: true,
            saves: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Fetch user's created pins
    const createdPins = await prisma.pin.findMany({
      where: { creatorId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        creator: {
          select: {
            username: true,
            avatar: true
          }
        },
        _count: {
          select: {
            likes: true,
            saves: true
          }
        }
      }
    });

    // Fetch user's saved pins
    const savedRelations = await prisma.save.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        pin: {
          include: {
            creator: {
              select: {
                username: true,
                avatar: true
              }
            },
            _count: {
              select: {
                likes: true,
                saves: true
              }
            }
          }
        }
      }
    });

    const savedPins = savedRelations.map(rel => rel.pin);

    res.status(200).json({
      user,
      createdPins,
      savedPins
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Error retrieving user profile.' });
  }
};

module.exports = {
  getPins,
  getPinById,
  createPin,
  toggleLikePin,
  commentOnPin,
  toggleSavePin,
  getUserProfile
};
