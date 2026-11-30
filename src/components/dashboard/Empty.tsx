import { FolderOpen } from "lucide-react";
export function Empty({ title, text }: { title: string; text: string }) { return <div className="dash-empty"><span><FolderOpen size={30} /></span><h3>{title}</h3><p>{text}</p></div>; }
