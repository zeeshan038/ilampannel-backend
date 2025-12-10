const router = require("express").Router();

//comtrollers
const { createStudent, loginStudent, getAllStudents, getStudent, updateStudent, deleteStudent, findStudentBySerialNo, checkStudentSerial } = require("../controllers/student");

//middleware
const { verifyUser } = require('../middlewares/verifyUser')

router.post('/login', loginStudent);

router.use(verifyUser);
router.get('/check-std-by-serial', checkStudentSerial)
router.post('/create', createStudent);
router.get('/all', getAllStudents);
router.get('/student/:id', getStudent);
router.put('/update/:id', updateStudent);
router.delete('/delete/:id', deleteStudent);
router.get('/find', findStudentBySerialNo);


module.exports = router;
