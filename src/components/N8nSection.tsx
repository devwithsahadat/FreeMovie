import React, { useState } from "react";
import { Key, Copy, Check, Trash2, HelpCircle, ArrowRight, Code, Server, Play } from "lucide-react";
import { ApiKey } from "../types";
import { motion } from "motion/react";

interface N8nSectionProps {
  apiKeys: ApiKey[];
  adminToken: string | null;
  onGenerateKey: (name: string) => Promise<void>;
  onDeleteKey: (id: string) => Promise<void>;
  isDefaultPassword?: boolean;
}

export default function N8nSection({
  apiKeys,
  adminToken,
  onGenerateKey,
  onDeleteKey,
  isDefaultPassword
}: N8nSectionProps) {
  const [keyName, setKeyName] = useState("");
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  // Derive current absolute URL dynamically for n8n webhook
  const currentOrigin = window.location.origin;
  const webhookUrl = `${currentOrigin}/api/n8n/video`;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyName.trim()) return;
    setGenerating(true);
    try {
      await onGenerateKey(keyName.trim());
      setKeyName("");
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string, type: "key" | "curl" | "payload") => {
    navigator.clipboard.writeText(text);
    if (type === "key") {
      setCopiedKeyId(id);
      setTimeout(() => setCopiedKeyId(null), 2000);
    } else {
      setCopiedText(type);
      setTimeout(() => setCopiedText(null), 2000);
    }
  };

  // Sample payloads and command
  const samplePayload = {
    title: "Awesome Cosmic Adventure",
    description: "Published completely automated using our custom n8n integration workflow pipeline.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80",
    duration: "4h 15m",
    category: "Trending",
    creator: "n8n Workflow Engine"
  };

  const samplePayloadStr = JSON.stringify(samplePayload, null, 2);
  const activeKeySample = apiKeys[0]?.key || "YOUR_GENERATED_API_KEY";
  const sampleCurl = `curl -X POST "${webhookUrl}" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: ${activeKeySample}" \\
  -d '${JSON.stringify(samplePayload)}'`;

  return (
    <div className="space-y-8" id="n8n-section-root">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <Server className="text-red-500 animate-pulse" />
            n8n Automation Integration
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Publish, update, and manage your Netflix-style movies instantly via external n8n workflows.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Key generation and listing */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#1c1c1e] rounded-xl border border-zinc-800/80 p-5 md:p-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-zinc-800/60 pb-3">
              <Key className="text-red-500" size={20} />
              <h3 className="text-lg font-bold text-white">Generate n8n Keys</h3>
            </div>

            {adminToken ? (
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Key Identifier (e.g. n8n local instance)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. production_pipeline"
                      value={keyName}
                      onChange={(e) => setKeyName(e.target.value)}
                      className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-red-500 transition-colors"
                      required
                    />
                    <button
                      type="submit"
                      disabled={generating}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 disabled:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      {generating ? "Generating..." : "Generate"}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="p-4 bg-zinc-900/50 border border-zinc-800/80 rounded-lg text-center">
                <p className="text-xs text-zinc-400">
                  ⚠️ Administrative authorization is required to generate API keys.
                </p>
                <p className="text-xs text-red-500 font-medium mt-1">
                  Please log in to the Admin Panel tab first.
                </p>
              </div>
            )}

            {/* Keys list */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Active keys ({apiKeys.length})
              </h4>

              {apiKeys.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-zinc-800 rounded-lg text-zinc-500 text-xs">
                  No active API keys found.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {apiKeys.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-zinc-800/60"
                      id={`key-row-${key.id}`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-bold text-white truncate">{key.name}</p>
                        {adminToken ? (
                          <p className="text-[11px] font-mono text-zinc-400 select-all truncate mt-0.5">
                            {key.key}
                          </p>
                        ) : (
                          <p className="text-[11px] font-mono text-zinc-500 truncate mt-0.5">
                            {key.key} (masked for security)
                          </p>
                        )}
                        <p className="text-[10px] text-zinc-500 mt-1">
                          Generated: {new Date(key.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {adminToken && (
                          <button
                            onClick={() => copyToClipboard(key.key, key.id, "key")}
                            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded transition-colors cursor-pointer"
                            title="Copy API Key"
                          >
                            {copiedKeyId === key.id ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                          </button>
                        )}
                        {adminToken && (
                          <button
                            onClick={() => onDeleteKey(key.id)}
                            className="p-1.5 bg-zinc-800 hover:bg-red-950/60 text-zinc-400 hover:text-red-400 rounded transition-colors cursor-pointer"
                            title="Delete Key"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#1c1c1e] rounded-xl border border-zinc-800/80 p-5 space-y-3 text-xs text-zinc-400">
            <h4 className="font-bold text-white flex items-center gap-1.5">
              <HelpCircle size={14} className="text-red-500" />
              What is an n8n webhook API Key?
            </h4>
            <p>
              It is a unique authentication token that authorizes n8n workflows to safely push and post movies directly into your streaming platform database without accessing your private admin login password.
            </p>
            <p className="text-[11px] bg-red-950/20 border border-red-900/30 text-red-400 p-2.5 rounded-md mt-2">
              <strong>Security advice:</strong> Treat generated keys with the same level of confidentiality as administrative passwords.
            </p>
          </div>
        </div>

        {/* Right column: Integration guide and technical info */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#1c1c1e] rounded-xl border border-zinc-800/80 p-5 md:p-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-zinc-800/60 pb-3">
              <Code className="text-red-500" size={20} />
              <h3 className="text-lg font-bold text-white">n8n Node Configuration Guide</h3>
            </div>

            {/* Endpoint block */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                1. Webhook Endpoint Target
              </h4>
              <div className="flex items-center gap-2 p-3 bg-zinc-900 rounded-lg border border-zinc-800 font-mono text-xs overflow-x-auto">
                <span className="px-2 py-0.5 bg-red-950/60 border border-red-900 text-red-500 rounded font-bold uppercase text-[10px]">
                  POST
                </span>
                <span className="text-white select-all">{webhookUrl}</span>
              </div>
            </div>

            {/* Node config */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                2. HTTP Request Node Setup
              </h4>
              <div className="p-4 bg-zinc-900 rounded-lg border border-zinc-800 text-xs text-zinc-300 space-y-2 leading-relaxed">
                <p>Configure an **HTTP Request** node in n8n with these exact specifications:</p>
                <ul className="list-disc list-inside pl-1 space-y-1 text-zinc-400">
                  <li><strong>Method:</strong> <code className="text-red-400">POST</code></li>
                  <li><strong>URL:</strong> <code className="text-white">{webhookUrl}</code></li>
                  <li><strong>Authentication:</strong> <code className="text-white">Header</code> or <code className="text-white">None</code> (specify manual headers)</li>
                  <li><strong>Headers:</strong> Add key <code className="text-zinc-300">x-api-key</code> with value as your generated key</li>
                  <li><strong>Send Body:</strong> <code className="text-white">Yes</code></li>
                  <li><strong>Content-Type:</strong> <code className="text-white">JSON</code></li>
                </ul>
              </div>
            </div>

            {/* Body Payload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  3. JSON Body Schema
                </h4>
                <button
                  onClick={() => copyToClipboard(samplePayloadStr, "", "payload")}
                  className="text-[11px] font-semibold text-red-500 flex items-center gap-1 hover:text-red-400 transition-colors cursor-pointer"
                >
                  {copiedText === "payload" ? <span className="text-green-500">Copied!</span> : <><Copy size={11} /> Copy JSON</>}
                </button>
              </div>
              <pre className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg text-[11px] font-mono text-zinc-400 overflow-x-auto leading-relaxed">
                {samplePayloadStr}
              </pre>
            </div>

            {/* CURL block */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Test using cURL Command
                </h4>
                <button
                  onClick={() => copyToClipboard(sampleCurl, "", "curl")}
                  className="text-[11px] font-semibold text-red-500 flex items-center gap-1 hover:text-red-400 transition-colors cursor-pointer"
                >
                  {copiedText === "curl" ? <span className="text-green-500">Copied!</span> : <><Copy size={11} /> Copy Curl</>}
                </button>
              </div>
              <pre className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg text-[11px] font-mono text-zinc-400 overflow-x-auto leading-relaxed whitespace-pre">
                {sampleCurl}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
