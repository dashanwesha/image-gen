import userModel from "../models/userModel.js";
import axios from "axios";

export const generateImage = async (req, res) => {
  try {

    const { userId, prompt } = req.body;

    // Check user
    const user = await userModel.findById(userId);

    if (!user || !prompt) {
      return res.json({
        success: false,
        message: "Missing Details"
      });
    }

    // Check credits
    if (user.creditBalance <= 0) {
      return res.json({
        success: false,
        message: "No Credit Balance",
        creditBalance: user.creditBalance
      });
    }

    // Call HuggingFace API
    const response = await axios.post(
      "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
      {
        inputs: prompt,
        options: {
          wait_for_model: true
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
          Accept: "image/png"
        },
        responseType: "arraybuffer",
        timeout: 60000
      }
    );

    // Convert image to base64
    const imageBase64 = Buffer.from(response.data, "binary").toString("base64");

    const resultImage = `data:image/png;base64,${imageBase64}`;

    // Deduct credit
    user.creditBalance -= 1;
    await user.save();

    // Send response
    res.json({
      success: true,
      resultImage,
      creditBalance: user.creditBalance
    });

  } catch (error) {

    console.log(
      "HF ERROR:",
      error.response?.data?.toString() || error.message
    );

    res.json({
      success: false,
      message: "Image generation failed"
    });

  }
};