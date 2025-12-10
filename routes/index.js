const router = require("express").Router();

const admin = require("./admin");
const student = require("./student");
const upload = require("./upload");
const employee = require("./employee");
const fee = require("./fee");
const dashboard = require('./dashboard');
const expense = require("./expense");
const attendance = require("./attendance");
const salary = require("./salary");

router.use("/admin", admin);
router.use("/student", student);
router.use("/upload", upload);
router.use("/employee", employee);
router.use("/fee", fee);
router.use("/dashboard", dashboard);
router.use("/expense", expense);
router.use("/attendance", attendance);
router.use("/salary", salary);


module.exports = router;
