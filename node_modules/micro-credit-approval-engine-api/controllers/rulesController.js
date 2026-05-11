import { RuleConfig } from '../models/RuleConfig.js';

export async function listRules(req, res, next) {
  try {
    const rules = await RuleConfig.find().sort({ updatedAt: -1 }).lean();
    res.json({ success: true, data: rules });
  } catch (err) {
    next(err);
  }
}

export async function updateRule(req, res, next) {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    if (updates.scoreWeights && typeof updates.scoreWeights === 'string') {
      try {
        updates.scoreWeights = JSON.parse(updates.scoreWeights);
      } catch {
        res.status(400);
        return next(new Error('scoreWeights must be valid JSON object'));
      }
    }

    const doc = await RuleConfig.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!doc) {
      res.status(404);
      return next(new Error('Rule configuration not found'));
    }
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}
