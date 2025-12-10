//NPM Package
const router = require("express").Router();

//comtrollers
const { registerUser, loginUser, updateUser, changePassword, getUser } = require("../controllers/admin");

//middleware
const {verifyUser} = require('../middlewares/verifyUser')

router.post('/register', registerUser);
router.post('/login', loginUser);

router.use(verifyUser);

router.put('/update', updateUser);
router.put('/change-password', changePassword);
router.get('/whoami', getUser);

module.exports = router;
