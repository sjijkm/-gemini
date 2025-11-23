import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getSmartAdvice = async (context: string, query: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model,
      contents: `你是一位专业的农业工程师和温室大棚管理专家。
      当前大棚环境数据: ${context}.
      用户问题: ${query}.
      请提供简洁、专业且可执行的建议，语气要符合中国农业技术专家的风格，适合作为毕业设计的演示内容。`,
    });
    return response.text || "暂时无法生成建议。";
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    return "连接 AI 分析服务失败。";
  }
};

export const analyzeMarketTrends = async (province: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model,
      contents: `分析中国${province}当前的蔬菜市场趋势。
      重点关注西红柿、黄瓜、辣椒等大宗作物。
      提供一段简短的总结，包括价格波动情况和未来一周的预测。
      基于典型的季节性数据进行合理的模拟分析。`,
    });
    return response.text || "暂无市场数据。";
  } catch (error) {
    console.error("Gemini Market Error:", error);
    return "市场分析服务不可用。";
  }
};

// Simulate obtaining precise weather via AI understanding of location
export const getWeatherInsight = async (province: string, county: string): Promise<string> => {
   try {
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model,
      contents: `生成一份针对中国${province}${county}的真实感农业气象简报。
      包含温度范围、湿度以及针对大棚管理的具体预警（如通风需求、霜冻风险、病虫害预防）。
      格式为一段简练的文字。`,
    });
    return response.text || "天气数据不可用。";
  } catch (error) {
    console.error("Gemini Weather Error:", error);
    return "天气服务不可用。";
  }
}