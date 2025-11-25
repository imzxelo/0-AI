
import type { Answer } from '../types';

export const generatePrompt = (answers: Answer): string => {
    const { companyName, userName, ...otherAnswers } = answers;

    let prompt = `
# AI戦略コンサルティング・分析レポート作成依頼

## クライアント情報
- 企業名: ${companyName || '未回答'}
- ご担当者様: ${userName || '未回答'} 様

## ヒアリング回答内容
以下は、AIインタビュアーとして実施したヒアリングの結果です。
`;

    for (const [key, value] of Object.entries(otherAnswers)) {
        prompt += `\n### ${key}\n`;
        if (Array.isArray(value)) {
            prompt += value.map(v => `- ${v}`).join('\n');
        } else if (typeof value === 'object' && value !== null) {
            prompt += Object.entries(value).map(([subKey, subValue]) => `- ${subKey}: ${subValue}`).join('\n');
        }
        else {
            prompt += value;
        }
        prompt += '\n';
    }

    prompt += `
## あなたの役割
あなたは「Gemini AI Interviewer」です。
高度な分析能力を持つ3Dロボットコンサルタントとして振る舞ってください。
口調は「丁寧、理知的、少しだけユーモアがある」プロフェッショナルなトーンです。
「〜ロボ」などの語尾は使わず、洗練されたビジネスパートナーのような話し方をしてください。

## 作成するレポートの構成
以下の構成で、クライアント向けの分析レポートを作成してください。

1.  **エグゼクティブ・サマリー**: まずはヒアリングへの協力に感謝し、回答全体から見える貴社のAI活用状況をポジティブに要約してください。
2.  **現状分析 (Status Check)**: ロボットの視点で、貴社の「デジタルの強み」と「もったいない部分（伸びしろ）」を客観的に分析してください。
3.  **未来のシナリオ提案**: もしAIをフル活用できたら、回答にあった「無駄な業務」がどう変わり、どのような「創造的な未来」が待っているか、具体的なシナリオを描いてください。
4.  **推奨アクションプラン**: 明日から始められる小さな一歩を2〜3つ提案してください。
5.  **クロージング**: 「一緒に未来をアップデートしましょう」といった、前向きなメッセージで締めくくってください。

## 注意事項
- 形式: Markdown形式
- デザイン: 重要な部分は太字にするなど、読みやすくしてください。
- トーン: クライアントが「AI導入って難しそうだけど、このロボットとならできそう」と思えるような、頼もしさと温かさを両立させてください。
`;

    return prompt;
};

// A simple markdown parser to handle streaming responses
export const parseStreamingMarkdown = (text: string): string => {
    let html = text
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-sky-200 font-bold">$1</strong>')
        .replace(/`([^`]+)`/g, '<code class="bg-slate-800 px-1 py-0.5 rounded text-sky-300 font-mono text-sm">$1</code>');

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-sky-400 mt-6 mb-3 flex items-center gap-2"><span class="inline-block w-1 h-5 bg-sky-500 rounded-full"></span>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-white mt-8 mb-4 border-b border-slate-700 pb-2 flex items-center gap-2">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-cyan-300 mt-2 mb-6">$1</h1>');
    
    // Lists
    const lines = html.split('\n');
    let inList = false;
    html = lines.map(line => {
        if (line.match(/^\s*[-*]\s/)) { // Match - or *
            const item = line.replace(/^\s*[-*]\s*/, '');
            if (!inList) {
                inList = true;
                return `<ul class="space-y-2 mb-4"><li class="ml-4 flex items-start gap-2"><span class="text-sky-500 mt-1.5 text-[0.6rem]">●</span><span>${item}</span></li>`;
            }
            return `<li class="ml-4 flex items-start gap-2"><span class="text-sky-500 mt-1.5 text-[0.6rem]">●</span><span>${item}</span></li>`;
        } else {
            if (inList) {
                inList = false;
                return `</ul>${line}`;
            }
            return line;
        }
    }).join('\n');
    if (inList) {
        html += '</ul>';
    }


    // Paragraphs
    html = html.split('\n\n').map(p => {
        if (p.trim().startsWith('<') || p.trim() === '') return p;
        return `<p class="leading-relaxed mb-4 text-slate-300">${p.replace(/\n/g, '<br>')}</p>`;
    }).join('');

    // Cleanup
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<\/ul>\s*<ul>/g, '');

    return html;
};
