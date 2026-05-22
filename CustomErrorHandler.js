class CustomErrorHandler extends Error {
    constructor(message, statusCode) {
        super(message); // Call the parent constructor with the message
        this.statusCode = statusCode; // Set the status code property
    }

    static badRequest(message = 'Bad Request') {
        return new CustomErrorHandler(message, 400);
    }

    static unauthorized(message = 'Unauthorized') {
        return new CustomErrorHandler(message, 401);
    }

    static notFound(message = 'Not Found') {
        return new CustomErrorHandler(message, 404);
    }

    static internalServerError(message = 'Internal Server Error') {
        return new CustomErrorHandler(message, 500);
    }

    // You can add more custom errors as needed
}

module.exports = CustomErrorHandler;