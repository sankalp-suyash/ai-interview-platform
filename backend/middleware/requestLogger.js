const requestLogger = (req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.path}`);

    next();
};

export default requestLogger;