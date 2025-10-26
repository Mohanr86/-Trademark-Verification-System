const SimilarityChecker = require('../services/similarityCheck');
const Trademark = require('../models/Trademark');
const SimilarityRecord = require('../models/SimilarityRecord');

class TrademarkController {
  async checkSimilarity(req, res) {
    try {
      const { trademarkId } = req.params;
      const trademark = await Trademark.findById(trademarkId);
      
      if (!trademark) {
        return res.status(404).json({
          success: false,
          error: 'Trademark not found'
        });
      }

      // Find all other trademarks
      const otherTrademarks = await Trademark.find({
        _id: { $ne: trademarkId },
        status: 'approved'
      });

      // Compare with each trademark
      const similarities = await Promise.all(
        otherTrademarks.map(async (otherTrademark) => {
          const result = await SimilarityChecker.compareTrademark(
            trademark,
            otherTrademark
          );

          // Save similarity record
          await SimilarityRecord.create({
            trademark1: trademark._id,
            trademark2: otherTrademark._id,
            similarityScore: result.overallSimilarity,
            features: result.details
          });

          return {
            trademark: otherTrademark,
            similarity: result
          };
        })
      );

      // Sort by similarity score
      similarities.sort((a, b) => 
        b.similarity.overallSimilarity - a.similarity.overallSimilarity
      );

      res.json({
        success: true,
        data: similarities.slice(0, 10) // Return top 10 similar trademarks
      });
    } catch (error) {
      console.error('Error in checkSimilarity:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async checkExistingTrademark(req, res) {
    try {
      const { name, description, category, imageBuffer } = req.body;
      
      // Create temporary trademark object
      const newTrademark = {
        name,
        description,
        category,
        imageBuffer
      };

      // Find all existing trademarks
      const existingTrademarks = await Trademark.find({ status: 'approved' });

      // Check similarity with existing trademarks
      const similarities = await Promise.all(
        existingTrademarks.map(async (existingTrademark) => {
          const result = await SimilarityChecker.compareTrademark(
            newTrademark,
            existingTrademark
          );

          return {
            trademark: existingTrademark,
            similarity: result,
            warning: result.overallSimilarity > 0.7 ? 'High similarity detected' :
                     result.overallSimilarity > 0.4 ? 'Moderate similarity detected' : null
          };
        })
      );

      // Filter and sort results
      const potentialConflicts = similarities
        .filter(item => item.similarity.overallSimilarity > 0.4)
        .sort((a, b) => b.similarity.overallSimilarity - a.similarity.overallSimilarity);

      const response = {
        success: true,
        hasPotentialConflicts: potentialConflicts.length > 0,
        conflicts: potentialConflicts.slice(0, 10),
        recommendation: potentialConflicts.length > 0 ? 
          'Similar trademarks found. Please review before submission.' : 
          'No significant conflicts found. Safe to proceed with submission.'
      };

      res.json(response);
    } catch (error) {
      console.error('Error in checkExistingTrademark:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Add other trademark-related controller methods here
}

module.exports = new TrademarkController();
