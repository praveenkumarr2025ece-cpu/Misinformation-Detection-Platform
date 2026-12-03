
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL, {
            serverSelectionTimeoutMS: 5000,
            bufferCommands: false
        });

        console.log("MongoDB connected successfully");

    } catch (err) {
        console.log("\n========== MONGODB CONNECTION ERROR ==========");

        console.log("Error name:", err.name);
        console.log("Error message:", err.message);

        console.log("\nDetailed error:");
        console.dir(err, { depth: 5 });

        if (err.reason && err.reason.servers) {
            console.log("\nIndividual server errors:");

            for (const [address, server] of err.reason.servers) {
                console.log("Server:", address);
                console.log("Reason:", server.error?.message || "Unknown");
            }
        }

        console.log("\n===============================================\n");
    }
};

module.exports = connectDB;
