/**
 * Task routes mounted at /api/tasks.
 * All endpoints require a valid JWT via authMiddleware.
 */

const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  taskIdParamSchema,
  createTaskSchema,
  updateTaskSchema,
  listTasksQuerySchema,
} = require('../validators/taskValidator');

const router = express.Router();

// Protect every task route with reusable JWT authentication middleware.
router.use(authMiddleware);

router.post('/', validate(createTaskSchema, 'body'), createTask);
router.get('/', validate(listTasksQuerySchema, 'query'), getTasks);
router.get('/:id', validate(taskIdParamSchema, 'params'), getTaskById);
router.put(
  '/:id',
  validate(taskIdParamSchema, 'params'),
  validate(updateTaskSchema, 'body'),
  updateTask
);
router.delete('/:id', validate(taskIdParamSchema, 'params'), deleteTask);

module.exports = router;
