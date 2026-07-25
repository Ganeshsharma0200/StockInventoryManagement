import Joi from 'joi';

export const schemas = {
    workflow: Joi.object({
        name: Joi.string().required(),
        steps: Joi.array().items(
            Joi.object({
                modelId: Joi.string().required(),
                operation: Joi.string().valid('text', 'image', 'video').required(),
                prompt: Joi.string().required(),
                comment: Joi.string().optional()
            })
        ).min(1).required()
    }),

    user: Joi.object({
        username: Joi.string().min(3).max(30).required(),
        password: Joi.string().min(6).required(),
        email: Joi.string().email().required()
    })
};

export const validate = (schema: Joi.ObjectSchema) => {
    return (req: any, res: any, next: any) => {
        const { error } = schema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        next();
    };
};
