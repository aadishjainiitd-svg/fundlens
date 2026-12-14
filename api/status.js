export default function handler(req,res){
  if(req.method!=='GET')return res.status(405).json({error:'Method not allowed.'});
  res.setHeader('Cache-Control','no-store');
  res.status(200).json({configured:false,model:'openai/gpt-oss-20b',models:['openai/gpt-oss-20b','openai/gpt-oss-120b','llama-3.3-70b-versatile','llama-3.1-8b-instant'],holdingsDate:'2026-11-30'});
}
