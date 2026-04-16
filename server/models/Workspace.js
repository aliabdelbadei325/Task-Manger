import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Workspace name is required'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    members: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        role: {
            type: String,
            enum: ['owner', 'admin', 'member', 'viewer'],
            default: 'member'
        },
        joinedAt: { type: Date, default: Date.now }
    }],
    inviteCode: {
        type: String,
        unique: true,
        sparse: true
    },
    settings: {
        allowMemberInvites: { type: Boolean, default: false },
        defaultProjectColor: { type: String, default: '#7c3aed' }
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for project count
workspaceSchema.virtual('projectCount', {
    ref: 'Project',
    localField: '_id',
    foreignField: 'workspace',
    count: true
});

// Generate invite code
workspaceSchema.methods.generateInviteCode = function () {
    this.inviteCode = Math.random().toString(36).substring(2, 15);
    return this.inviteCode;
};

// Check if user is member
workspaceSchema.methods.isMember = function (userId) {
    return this.members.some(member =>
        member.user.toString() === userId.toString()
    );
};

// Check if user is admin
workspaceSchema.methods.isAdmin = function (userId) {
    const member = this.members.find(m =>
        m.user.toString() === userId.toString()
    );
    return member && ['owner', 'admin'].includes(member.role);
};

const Workspace = mongoose.model('Workspace', workspaceSchema);

export default Workspace;
