/**
 * Task CRUD controllers.
 * Every operation enforces strict per-user data isolation using req.user.id.
 */

const mongoose = require('mongoose');
const Task = require('../models/Task');
const { AppError } = require('../middleware/errorMiddleware');

/**
 * Escapes special RegExp characters to safely build case-insensitive title searches.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Fetches a task by ID and verifies ownership.
 * Throws 404 when not found and 403 when owned by another user.
 */
async function findOwnedTask(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }
  if (task.user_id.toString() !== userId) {
    throw new AppError('You do not have permission to access this task.', 403);
  }
  return task;
}

/**
 * POST /api/tasks
 * Creates a new task scoped to the authenticated user.
 */
async function createTask(req, res, next) {
  try {
    const { title, description, priority, status, due_date } = req.body;

    const task = await Task.create({
      user_id: req.user.id,
      title,
      description,
      priority,
      status,
      due_date: due_date ?? null,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: {
        task: task.toJSON(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks
 * Lists only req.user.id's tasks with search, filters, sorting, pagination,
 * plus overall summary counts for dashboard KPI cards.
 */
async function getTasks(req, res, next) {
  try {
    const { search, status, priority, sortBy, order, page, limit } = req.query;
    const ownerObjectId = new mongoose.Types.ObjectId(req.user.id);

    // Filter scoped strictly to the authenticated user.
    const filter = { user_id: ownerObjectId };

    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: 'i' };
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    // Explicit whitelist prevents arbitrary field sorting.
    const allowedSortFields = { createdAt: 'createdAt', due_date: 'due_date' };
    const sortField = allowedSortFields[sortBy] || 'createdAt';
    const sortDirection = order === 'asc' ? 1 : -1;
    const sort = { [sortField]: sortDirection, _id: -1 };

    const skip = (page - 1) * limit;

    const [tasks, totalItems, statusAggregation] = await Promise.all([
      Task.find(filter).sort(sort).skip(skip).limit(limit),
      Task.countDocuments(filter),
      Task.aggregate([
        { $match: { user_id: ownerObjectId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const stats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
    };

    for (const bucket of statusAggregation) {
      stats.total += bucket.count;
      if (bucket._id === 'Pending') stats.pending = bucket.count;
      else if (bucket._id === 'In Progress') stats.inProgress = bucket.count;
      else if (bucket._id === 'Completed') stats.completed = bucket.count;
    }

    const totalPages = Math.max(1, Math.ceil(totalItems / limit));

    return res.status(200).json({
      success: true,
      data: {
        tasks: tasks.map((task) => task.toJSON()),
        stats,
        pagination: {
          page,
          limit,
          totalItems,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks/:id
 * Returns a single task owned by the authenticated user.
 */
async function getTaskById(req, res, next) {
  try {
    const task = await findOwnedTask(req.params.id, req.user.id);

    return res.status(200).json({
      success: true,
      data: {
        task: task.toJSON(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/tasks/:id
 * Updates allowed fields on a task owned by the authenticated user.
 */
async function updateTask(req, res, next) {
  try {
    const task = await findOwnedTask(req.params.id, req.user.id);

    const allowedFields = ['title', 'description', 'priority', 'status', 'due_date'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    await task.save();

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: {
        task: task.toJSON(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/tasks/:id
 * Deletes a task owned by the authenticated user.
 */
async function deleteTask(req, res, next) {
  try {
    const task = await findOwnedTask(req.params.id, req.user.id);
    await task.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: {
        deletedId: task._id.toString(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
