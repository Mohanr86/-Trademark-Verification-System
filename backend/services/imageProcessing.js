const tf = require('@tensorflow/tfjs-node');
const sharp = require('sharp');

class ImageProcessor {
  async preprocessImage(imageBuffer) {
    // Resize image to standard size and convert to RGB
    const processedImage = await sharp(imageBuffer)
      .resize(224, 224)
      .removeAlpha()
      .toBuffer();
    
    return processedImage;
  }

  async extractFeatures(imageBuffer) {
    // Load pre-trained model
    const model = await tf.loadLayersModel('path/to/model');
    
    // Convert image to tensor
    const tensor = tf.node.decodeImage(imageBuffer, 3)
      .expandDims()
      .toFloat()
      .div(255.0);
    
    // Extract features
    const features = model.predict(tensor);
    
    return features.arraySync()[0];
  }
}

module.exports = new ImageProcessor();
