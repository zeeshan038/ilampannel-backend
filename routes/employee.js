const router = require("express").Router();

//comtrollers
const { createEmployee, getAllEmployees, getEmployee, updateEmployee, deleteEmployee } = require("../controllers/employee");

//middleware
const { verifyUser } = require('../middlewares/verifyUser')

router.use(verifyUser);
router.post('/create', createEmployee);
router.get('/all', getAllEmployees);
router.get('/employee/:id', getEmployee);
router.put('/update/:id', updateEmployee);
router.delete('/delete/:id', deleteEmployee);





module.exports = router;