export const checkOwnership = ({ model, ownerField = "ownerId" }) => {
  return async (req, res, next) => {
    try {
      const resourceId =
        req.params.id ||
        req.params.restaurantId ||
        req.params.hotelId ||
        req.body.restaurantId ||
        req.body.hotelId ||
        req.query.restaurantId ||
        req.query.hotelId;

      if (!resourceId) {
        return res.status(400).json({ message: "Resource ID required" });
      }

      const resource = await model.findOne({
        _id: resourceId,
        [ownerField]: req.userDoc._id,
      });

      if (!resource) {
        return res.status(403).json({
          message: "You do not own this resource",
        });
      }

      req.resource = resource; // attach for later
      next();
    } catch (err) {
      next(err);
    }
  };
};