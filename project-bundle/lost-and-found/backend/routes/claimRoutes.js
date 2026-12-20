const express = require('express');
const router = express.Router();
const {
  createClaim,
  getMyClaims,
  getAllClaims,
  updateClaimStatus
} = require('../controllers/claimController.js');

const authModule = require('../middleware/auth');
const protect =
  typeof authModule === 'function'
    ? authModule
    : authModule.protect || authModule.verifyToken || authModule.authenticate || authModule.auth;

if (typeof protect !== 'function') {
  throw new Error('middleware/auth se protect function export nahi ho raha.');
}

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Sirf admin item claim kar sakta hai.'
    });
  }
  next();
};

router.post('/', protect, adminOnly, createClaim);
router.get('/my', protect, getMyClaims);
router.get('/all', protect, adminOnly, getAllClaims);
router.get('/', protect, getMyClaims);
router.patch('/:id/status', protect, adminOnly, updateClaimStatus);
router.patch('/:id', protect, adminOnly, updateClaimStatus);

module.exports = router;