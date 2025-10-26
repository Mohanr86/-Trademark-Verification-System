const ImageProcessor = require('./imageProcessing');

class SimilarityChecker {
  calculateVisualSimilarity(features1, features2) {
    // Cosine similarity between feature vectors
    const dotProduct = features1.reduce((sum, val, i) => sum + val * features2[i], 0);
    const magnitude1 = Math.sqrt(features1.reduce((sum, val) => sum + val * val, 0));
    const magnitude2 = Math.sqrt(features2.reduce((sum, val) => sum + val * val, 0));
    
    return dotProduct / (magnitude1 * magnitude2);
  }

  calculateTextSimilarity(text1, text2) {
    // Levenshtein distance for text similarity
    const matrix = Array(text2.length + 1).fill().map(() => 
      Array(text1.length + 1).fill(0)
    );

    for (let i = 0; i <= text1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= text2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= text2.length; j++) {
      for (let i = 1; i <= text1.length; i++) {
        const substitutionCost = text1[i - 1] === text2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + substitutionCost
        );
      }
    }

    const maxLength = Math.max(text1.length, text2.length);
    return 1 - matrix[text2.length][text1.length] / maxLength;
  }

  async compareTrademark(trademark1, trademark2) {
    // Extract features from both images
    const features1 = await ImageProcessor.extractFeatures(trademark1.imageBuffer);
    const features2 = await ImageProcessor.extractFeatures(trademark2.imageBuffer);

    // Calculate similarities
    const visualSimilarity = this.calculateVisualSimilarity(features1, features2);
    const textSimilarity = this.calculateTextSimilarity(trademark1.name, trademark2.name);

    // Calculate category similarity
    const categorySimilarity = trademark1.category === trademark2.category ? 1 : 0;

    // Weighted average of similarities
    const overallSimilarity = (
      visualSimilarity * 0.6 + 
      textSimilarity * 0.3 + 
      categorySimilarity * 0.1
    );

    return {
      overallSimilarity,
      details: {
        visualSimilarity,
        textSimilarity,
        categorySimilarity
      }
    };
  }
}

module.exports = new SimilarityChecker();
