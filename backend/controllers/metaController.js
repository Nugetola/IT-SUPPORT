const { DepartmentModel, CategoryModel } = require('../models/DepartmentModel');
const UserModel = require('../models/UserModel');

exports.getMeta = async (req, res, next) => {
    try {
        const [departments, categories, agents] = await Promise.all([
            DepartmentModel.findAll(false),
            CategoryModel.findAll(false),
            UserModel.findAllAgents()
        ]);

        res.json({
            success: true,
            data: {
                departments,
                categories,
                agents
            }
        });
    } catch (error) {
        next(error);
    }
};
