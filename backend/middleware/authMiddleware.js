
function isAuthenticated(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    next();
}

function isAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    if (req.session.user.role_id !== 1) {
        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }

    next();
}

function isStoreOwner(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    if (req.session.user.role_id !== 3) {
        return res.status(403).json({
            message: "Access denied. Store Owner only."
        });
    }

    next();
}

module.exports = {
    isAuthenticated,
    isAdmin,
    isStoreOwner
};
