import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'File name is required'],
        trim: true
    },
    url: {
        type: String,
        required: [true, 'File URL is required']
    },
    type: {
        type: String,
        required: true
    },
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    uploadedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for performance
fileSchema.index({ workspace: 1 });
fileSchema.index({ createdBy: 1 });

const File = mongoose.model('File', fileSchema);

export default File;
