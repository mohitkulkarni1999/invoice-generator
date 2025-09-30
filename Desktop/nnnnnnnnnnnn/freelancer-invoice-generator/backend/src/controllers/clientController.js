const { Client } = require('../models');
const { ApiError } = require('../middleware/errorHandler');
const { Op } = require('sequelize');

// @desc    Get all clients for logged-in user
// @route   GET /api/clients
// @access  Private
const getClients = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { user_id: req.userId };

    // Search functionality
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { company: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Client.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        clients: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single client
// @route   GET /api/clients/:id
// @access  Private
const getClient = async (req, res, next) => {
  try {
    const client = await Client.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId
      }
    });

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    res.json({
      success: true,
      data: { client }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new client
// @route   POST /api/clients
// @access  Private
const createClient = async (req, res, next) => {
  try {
    const clientData = {
      ...req.body,
      user_id: req.userId
    };

    const client = await Client.create(clientData);

    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: { client }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update client
// @route   PUT /api/clients/:id
// @access  Private
const updateClient = async (req, res, next) => {
  try {
    const client = await Client.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId
      }
    });

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    // Update fields
    const allowedFields = ['name', 'email', 'company', 'phone', 'address', 'city', 'state', 'zip_code', 'country', 'notes'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        client[field] = req.body[field];
      }
    });

    await client.save();

    res.json({
      success: true,
      message: 'Client updated successfully',
      data: { client }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete client
// @route   DELETE /api/clients/:id
// @access  Private
const deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId
      }
    });

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    // Soft delete by setting is_active to false
    client.is_active = false;
    await client.save();

    res.json({
      success: true,
      message: 'Client deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get client statistics
// @route   GET /api/clients/stats
// @access  Private
const getClientStats = async (req, res, next) => {
  try {
    const totalClients = await Client.count({
      where: { user_id: req.userId, is_active: true }
    });

    const recentClients = await Client.findAll({
      where: { user_id: req.userId, is_active: true },
      order: [['created_at', 'DESC']],
      limit: 5,
      attributes: ['id', 'name', 'email', 'company', 'created_at']
    });

    res.json({
      success: true,
      data: {
        total_clients: totalClients,
        recent_clients: recentClients
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  getClientStats
};
