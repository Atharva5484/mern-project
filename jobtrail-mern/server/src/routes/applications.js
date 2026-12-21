const router = require('express').Router();
const c = require('../controllers/applicationController');

router.get('/stats', c.stats); // must come before '/:id'
router.route('/').get(c.list).post(c.create);
router.route('/:id').get(c.get).put(c.update).delete(c.remove);

module.exports = router;
