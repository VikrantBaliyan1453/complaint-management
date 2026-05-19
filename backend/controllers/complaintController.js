const Complaint = require('../models/Complaint');

// @desc    Add new complaint
// @route   POST /api/complaints
const addComplaint = async (req, res, next) => {
  try {
    const { name, email, title, description, category, location } = req.body;

    if (!name || !email || !title || !description || !category || !location) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    const complaint = await Complaint.create({
      name, email, title, description, category, location,
      userId: req.user ? req.user.id : null
    });

    res.status(201).json({ 
      success: true, 
      message: 'Complaint registered successfully!', 
      complaint 
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints
// @route   GET /api/complaints
const getAllComplaints = async (req, res, next) => {
  try {
    const { category, status } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });

    res.status(200).json({ 
      success: true, 
      count: complaints.length, 
      complaints 
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaint by ID
// @route   GET /api/complaints/:id
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.status(200).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id
const updateComplaint = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.status(200).json({ 
      success: true, 
      message: 'Status updated successfully!', 
      complaint 
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.status(200).json({ success: true, message: 'Complaint deleted successfully!' });
  } catch (error) {
    next(error);
  }
};

// @desc    Search complaints by location
// @route   GET /api/complaints/search
const searchByLocation = async (req, res, next) => {
  try {
    const { location } = req.query;
    if (!location) {
      return res.status(400).json({ success: false, message: 'Location query required' });
    }

    const complaints = await Complaint.find({ 
      location: { $regex: location, $options: 'i' } 
    }).sort({ createdAt: -1 });

    res.status(200).json({ 
      success: true, 
      count: complaints.length, 
      complaints 
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  addComplaint, 
  getAllComplaints, 
  getComplaintById, 
  updateComplaint, 
  deleteComplaint, 
  searchByLocation 
};