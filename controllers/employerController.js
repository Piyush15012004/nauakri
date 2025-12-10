// controllers/employerController.js
const { validationResult } = require("express-validator");


/**
 * Create employer registration
 * POST /api/employers
 */
exports.createEmployer = async(req, res, next) => {
    try {
        // validation
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).json({ errors: errors.array() });
        }

        const payload = {...req.body };

        // allow client to pass skills as comma string -> array
        if (typeof payload.skills === "string") {
            payload.skills = payload.skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
        }

        // optionally link to authenticated user
        if (req.user && req.user.id) {
            payload.userId = req.user.id;
        }

        const employer = new Employer(payload);
        await employer.save();

        res.status(201).json({ message: "Employer profile created", data: employer });
    } catch (err) {
        next(err);
    }
};

/**
 * Get employer by id (optional)
 */
exports.getEmployer = async(req, res, next) => {
    try {
        const emp = await Employer.findById(req.params.id);
        if (!emp) return res.status(404).json({ message: "Not found" });
        res.json({ data: emp });
    } catch (err) {
        next(err);
    }
};