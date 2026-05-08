const Asset = require('../models/Asset');

// Get all assets
exports.getAssets = async (req, res) => {
  try {
    const assets = await Asset.find();
    res.json(assets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create an asset
exports.createAsset = async (req, res) => {
  const assetData = { ...req.body };
  
  // Auto-generate assetId not provided
  if (!assetData.assetId) {
    const count = await Asset.countDocuments();
    assetData.assetId = `AST-${1000 + count + 1}`;
  }

  const asset = new Asset(assetData);
  try {
    const newAsset = await asset.save();
    res.status(201).json(newAsset);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update an asset
exports.updateAsset = async (req, res) => {
  try {
    // Support both MongoDB id and custom assetId
    const query = req.params.id.startsWith('AST-') 
      ? { assetId: req.params.id } 
      : { _id: req.params.id };
    
    const updatedAsset = await Asset.findOneAndUpdate(query, req.body, { new: true });
    if (!updatedAsset) return res.status(404).json({ message: 'Asset not found' });
    res.json(updatedAsset);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete an asset
exports.deleteAsset = async (req, res) => {
  try {
    const query = req.params.id.startsWith('AST-')
      ? { assetId: req.params.id }
      : { _id: req.params.id };
    
    const asset = await Asset.findOneAndDelete(query);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    res.json({ message: 'Asset deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
