// Request Logger Middleware
export const logger = (req, res, next) => {
    const start = Date.now();

    // Log request
    console.log(`\n📥 ${req.method} ${req.path}`);

    if (Object.keys(req.body).length > 0) {
        console.log('📦 Body:', JSON.stringify(req.body, null, 2));
    }

    if (Object.keys(req.query).length > 0) {
        console.log('🔍 Query:', req.query);
    }

    // Capture original end function
    const originalEnd = res.end;

    res.end = function (...args) {
        const duration = Date.now() - start;
        const statusColor = res.statusCode >= 400 ? '❌' : '✅';

        console.log(`${statusColor} ${res.statusCode} - ${duration}ms\n`);

        // Call original end
        originalEnd.apply(res, args);
    };

    next();
};
