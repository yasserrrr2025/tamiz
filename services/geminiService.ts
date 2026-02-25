import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, PlanAction } from "../types";

const actionSchema = {
  type: Type.OBJECT,
  properties: {
    domain: { type: Type.STRING, description: "يجب أن يكون أحد: القيادة المدرسية، التعليم والتعلم، نواتج التعلم، البيئة المدرسية" },
    objective: { type: Type.STRING },
    action: { type: Type.STRING },
    executionTime: { type: Type.STRING },
    responsibility: { type: Type.STRING },
    indicators: { type: Type.STRING },
    impactScore: { type: Type.NUMBER },
    effortScore: { type: Type.NUMBER },
  },
  required: ["domain", "objective", "action", "responsibility"]
};

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    metadata: {
      type: Type.OBJECT,
      properties: {
        schoolName: { type: Type.STRING },
        ministryId: { type: Type.STRING },
        educationOffice: { type: Type.STRING },
        city: { type: Type.STRING },
        studentCount: { type: Type.NUMBER },
        evaluationDate: { type: Type.STRING },
        overallScore: { type: Type.NUMBER },
      },
      required: ["schoolName", "overallScore"]
    },
    domains: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          score: { type: Type.NUMBER },
          description: { type: Type.STRING },
        },
      },
    },
    swot: {
      type: Type.OBJECT,
      properties: {
        strengths: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { point: { type: Type.STRING }, description: { type: Type.STRING } } } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { point: { type: Type.STRING }, description: { type: Type.STRING } } } },
        opportunities: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { point: { type: Type.STRING }, description: { type: Type.STRING } } } },
        threats: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { point: { type: Type.STRING }, description: { type: Type.STRING } } } },
      },
      required: ["strengths", "weaknesses", "opportunities", "threats"]
    },
    improvementPlan: { 
      type: Type.ARRAY, 
      items: actionSchema,
      description: "خطة التحسين: يجب توفير 4 إجراءات لكل مجال من المجالات الأربعة (المجموع 16)"
    },
    operationalPlan: { 
      type: Type.ARRAY, 
      items: actionSchema,
      description: "الخطة التشغيلية: يجب توفير 4 مبادرات لكل مجال من المجالات الأربعة (المجموع 16)"
    },
    indicatorsHandling: {
      type: Type.ARRAY,
      description: "قائمة بالمؤشرات ومستوى كل منها وخطة المعالجة أو التعزيز",
      items: {
        type: Type.OBJECT,
        properties: {
          indicatorName: { type: Type.STRING, description: "اسم المؤشر" },
          level: { type: Type.STRING, description: "مستوى المؤشر: التهيئة، الانطلاق، التقدم، أو التميز" },
          actionPlan: { type: Type.STRING, description: "خطة المعالجة (للمستويات الثلاثة الأولى) أو خطة التعزيز (لمستوى التميز)" }
        }
      }
    },
    recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["metadata", "domains", "swot", "improvementPlan", "operationalPlan"]
};

export const analyzeSchoolReport = async (base64Pdf: string): Promise<AnalysisResult> => {
  // استخدام التنسيق المطلوب حصرياً لمفتاح API
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    حلل تقرير التقويم المدرسي المرفق استناداً إلى معايير هيئة تقويم التعليم والتدريب السعودية.
    
    المطلوب استخراجه بدقة فائقة:
    1. تحليل SWOT شامل: استخرج 4 نقاط حقيقية ومفصلة لكل قسم (قوة، ضعف، فرص، تهديدات). حلل كل كلمة في التقرير.
    2. خطة التحسين (Improvement Plan): استخرج 4 إجراءات تطويرية لكل مجال من المجالات الأربعة (القيادة المدرسية، التعليم والتعلم، نواتج التعلم، البيئة المدرسية). المجموع الإجمالي 16 إجراء.
    3. الخطة التشغيلية (Operational Plan): استخرج 4 مبادرات استدامة لكل مجال من المجالات الأربعة. المجموع الإجمالي 16 مبادرة.
    4. معالجة وتعزيز المؤشرات: استخرج المؤشرات المذكورة في التقرير وصنفها حسب مستوياتها (التهيئة، الانطلاق، التقدم، التميز). ضع خطة 'معالجة' للمؤشرات في مستويات (التهيئة، الانطلاق، التقدم)، وخطة 'تعزيز' للمؤشرات في مستوى (التميز).
    5. البيانات الوصفية والدرجات الرقمية.

    ملاحظة هامة: يجب أن يحتوي كل مجال من المجالات الأربعة على 4 إجراءات/مبادرات على الأقل في كل خطة.
    اللغة: عربية تربوية رسمية سعودية.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: [
        { 
          parts: [
            { text: prompt }, 
            { inlineData: { mimeType: "application/pdf", data: base64Pdf } }
          ] 
        }
      ],
      config: { 
        responseMimeType: "application/json", 
        responseSchema: analysisSchema, 
        temperature: 0.1,
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      
      const mapPlan = (p: any, type: 'improvement' | 'operational') => ({
        ...p,
        id: Math.random().toString(36).substring(2, 11),
        planType: type,
        status: 'pending',
        progress: 0,
        evidence: ''
      });

      parsed.improvementPlan = (parsed.improvementPlan || []).map((p: any) => mapPlan(p, 'improvement'));
      parsed.operationalPlan = (parsed.operationalPlan || []).map((p: any) => mapPlan(p, 'operational'));
      
      return parsed as AnalysisResult;
    }
    throw new Error("فشل استخراج البيانات من التقرير.");
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

export const askSchoolAdvisor = async (history: {role: string, text: string}[], contextData: AnalysisResult, question: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "أنت خبير جودة تعليمي سعودي متخصص في معايير هيئة تقويم التعليم والتدريب. قدم استشارات عملية ومبنية على التقرير المرفق.",
    }
  });

  await chat.sendMessage({ 
    message: `Context: مدرسة ${contextData.metadata?.schoolName}, الدرجة: ${contextData.metadata?.overallScore}%.` 
  });

  const result = await chat.sendMessage({ message: question });
  return result.text;
};

export const generateOfficialContent = async (type: string, data: AnalysisResult) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let prompt = `اكتب ${type === 'congrats' ? 'خطاب تهنئة رسمي للمعلمين' : type === 'parents' ? 'رسالة طمأنة وتوضيح خطط لأولياء الأمور' : 'تغريدة احترافية لإعلان الإنجاز'} لمدرسة ${data.metadata?.schoolName} بناءً على نتائج التقويم والدرجة ${data.metadata?.overallScore}%.`;
  
  const response = await ai.models.generateContent({ 
    model: "gemini-3-flash-preview", 
    contents: [{ parts: [{ text: prompt }] }] 
  });
  return response.text;
};

export const rewriteAsSmartGoal = async (objective: string, domain: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `أنت خبير جودة وتخطيط مدرسي.
قم بإعادة صياغة الهدف التالي ليصبح "هدفاً ذكياً" (SMART Goal) ومختصراً جداً ومناسباً لمجال "${domain}" في مدرسة.
يجب أن يكون الهدف: محدد، قابل للقياس، يمكن تحقيقه، ذو صلة، ومحدد بوقت (مثلاً: بنهاية الفصل الدراسي، خلال شهرين، إلخ).
الهدف الحالي: ${objective}

أعد كتابة الهدف فقط بدون أي مقدمات أو شروحات إضافية.`;
  
  const response = await ai.models.generateContent({ 
    model: "gemini-3-flash-preview", 
    contents: [{ parts: [{ text: prompt }] }] 
  });
  return response.text?.trim() || objective;
};