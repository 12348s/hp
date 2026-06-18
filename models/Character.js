const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    house: {
      type: String,
      enum: ['Gryffindor', 'Slytherin', 'Hufflepuff', 'Ravenclaw', 'Unknown'],
      default: 'Unknown',
    },
    role: { type: String, trim: true },        
    bloodStatus: { type: String, trim: true },  
    description: { type: String },
    image: { type: String },                    

   
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Character', characterSchema);
