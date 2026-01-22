import { useState } from 'react'
import { callAIAgent, type NormalizedAgentResponse } from '@/utils/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Edit, Copy, Check, Loader2, FileText, Hash, Users, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent ID
const CONTENT_COORDINATOR_AGENT_ID = "6971bb2ed6d0dcaec11193ff"

// TypeScript interfaces based on REAL test response
interface SuggestedHashtags {
  x: string[]
  linkedin: string[]
  reddit: string[]
}

interface SocialContent {
  x_post: string
  x_character_count: number
  linkedin_post: string
  linkedin_word_count: number
  reddit_post: string
  reddit_word_count: number
  suggested_hashtags: SuggestedHashtags
  engagement_tips?: string
}

interface BlogContent {
  title: string
  meta_description: string
  primary_keyword: string
  content: string
  word_count: number
  key_takeaways: string[]
  seo_score: number
  reading_time: number
}

interface ContentPackage {
  blog: BlogContent
  social: SocialContent
}

interface ContentResult {
  topic: string
  research_summary: string
  blog_title: string
  blog_word_count: number
  social_posts_created: number
  content_package: ContentPackage
  workflow_status: string
}

// Component for copy button with inline feedback
function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button
      onClick={handleCopy}
      variant="outline"
      size="sm"
      className={cn("gap-2", className)}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" />
          Copy
        </>
      )}
    </Button>
  )
}

// Recent topics component
function RecentTopics({ topics, onSelect }: { topics: string[]; onSelect: (topic: string) => void }) {
  if (topics.length === 0) return null

  return (
    <div className="mt-6">
      <p className="text-sm text-gray-400 mb-2">Recent Topics:</p>
      <div className="flex flex-wrap gap-2">
        {topics.map((topic, i) => (
          <button
            key={i}
            onClick={() => onSelect(topic)}
            className="px-3 py-1 bg-[#1a1a2e]/50 text-gray-300 rounded-full text-sm hover:bg-[#1a1a2e] transition-colors border border-gray-700"
          >
            {topic}
          </button>
        ))}
      </div>
    </div>
  )
}

// Loading states component
function LoadingStates({ stage }: { stage: number }) {
  const stages = [
    "Researching topic...",
    "Writing blog post...",
    "Creating social snippets...",
    "Finalizing content package..."
  ]

  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <Loader2 className="h-12 w-12 text-[#ff6b6b] animate-spin" />
      <p className="text-lg text-gray-300">{stages[Math.min(stage, stages.length - 1)]}</p>
      <div className="flex gap-2">
        {stages.map((_, i) => (
          <div
            key={i}
            className={cn(
              "w-2 h-2 rounded-full transition-colors",
              i <= stage ? "bg-[#ff6b6b]" : "bg-gray-700"
            )}
          />
        ))}
      </div>
    </div>
  )
}

// Blog tab content
function BlogTab({ blog }: { blog: BlogContent }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-white mb-2">{blog.title}</h2>
          <p className="text-gray-400 text-sm">{blog.meta_description}</p>
        </div>
        <div className="flex gap-2 ml-4">
          <Badge variant="secondary" className="bg-[#1a1a2e] text-gray-300">
            {blog.word_count} words
          </Badge>
          <Badge variant="secondary" className="bg-[#1a1a2e] text-gray-300">
            {blog.reading_time} min read
          </Badge>
          <CopyButton text={blog.content} />
        </div>
      </div>

      <Separator className="bg-gray-700" />

      <ScrollArea className="h-[500px] pr-4">
        <div className="prose prose-invert max-w-none">
          <div className="text-gray-300 whitespace-pre-wrap leading-relaxed">
            {blog.content}
          </div>
        </div>
      </ScrollArea>

      {blog.key_takeaways && blog.key_takeaways.length > 0 && (
        <>
          <Separator className="bg-gray-700" />
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Key Takeaways</h3>
            <ul className="space-y-2">
              {blog.key_takeaways.map((takeaway, i) => (
                <li key={i} className="text-gray-300 flex gap-2">
                  <span className="text-[#ff6b6b] mt-1">•</span>
                  <span>{takeaway}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

// X (Twitter) tab content
function XTab({ social }: { social: SocialContent }) {
  return (
    <div className="space-y-6">
      <div className="bg-[#1a1a2e] rounded-lg p-6 border border-gray-700">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Tweet</h3>
          <div className="flex gap-2">
            <Badge variant="secondary" className="bg-gray-800 text-gray-300">
              {social.x_character_count}/280
            </Badge>
            <CopyButton text={social.x_post} />
          </div>
        </div>
        <p className="text-gray-300 leading-relaxed">{social.x_post}</p>
      </div>

      {social.suggested_hashtags.x && social.suggested_hashtags.x.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
            <Hash className="h-4 w-4" />
            Suggested Hashtags
          </h4>
          <div className="flex flex-wrap gap-2">
            {social.suggested_hashtags.x.map((tag, i) => (
              <Badge key={i} variant="outline" className="text-[#ff6b6b] border-[#ff6b6b]">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {social.engagement_tips && (
        <div className="bg-[#1a1a2e]/50 rounded-lg p-4 border border-gray-800">
          <h4 className="text-sm font-semibold text-gray-400 mb-2">Engagement Tips</h4>
          <p className="text-gray-300 text-sm">{social.engagement_tips}</p>
        </div>
      )}
    </div>
  )
}

// LinkedIn tab content
function LinkedInTab({ social }: { social: SocialContent }) {
  return (
    <div className="space-y-6">
      <div className="bg-[#1a1a2e] rounded-lg p-6 border border-gray-700">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">LinkedIn Post</h3>
          <div className="flex gap-2">
            <Badge variant="secondary" className="bg-gray-800 text-gray-300">
              {social.linkedin_word_count} words
            </Badge>
            <CopyButton text={social.linkedin_post} />
          </div>
        </div>
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{social.linkedin_post}</p>
      </div>

      {social.suggested_hashtags.linkedin && social.suggested_hashtags.linkedin.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
            <Hash className="h-4 w-4" />
            Suggested Hashtags
          </h4>
          <div className="flex flex-wrap gap-2">
            {social.suggested_hashtags.linkedin.map((tag, i) => (
              <Badge key={i} variant="outline" className="text-[#ff6b6b] border-[#ff6b6b]">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {social.engagement_tips && (
        <div className="bg-[#1a1a2e]/50 rounded-lg p-4 border border-gray-800">
          <h4 className="text-sm font-semibold text-gray-400 mb-2">Engagement Tips</h4>
          <p className="text-gray-300 text-sm">{social.engagement_tips}</p>
        </div>
      )}
    </div>
  )
}

// Reddit tab content
function RedditTab({ social }: { social: SocialContent }) {
  return (
    <div className="space-y-6">
      <div className="bg-[#1a1a2e] rounded-lg p-6 border border-gray-700">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Reddit Post</h3>
          <div className="flex gap-2">
            <Badge variant="secondary" className="bg-gray-800 text-gray-300">
              {social.reddit_word_count} words
            </Badge>
            <CopyButton text={social.reddit_post} />
          </div>
        </div>
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{social.reddit_post}</p>
      </div>

      {social.suggested_hashtags.reddit && social.suggested_hashtags.reddit.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
            <Users className="h-4 w-4" />
            Suggested Subreddits
          </h4>
          <div className="flex flex-wrap gap-2">
            {social.suggested_hashtags.reddit.map((sub, i) => (
              <Badge key={i} variant="outline" className="text-[#ff6b6b] border-[#ff6b6b]">
                {sub}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {social.engagement_tips && (
        <div className="bg-[#1a1a2e]/50 rounded-lg p-4 border border-gray-800">
          <h4 className="text-sm font-semibold text-gray-400 mb-2">Engagement Tips</h4>
          <p className="text-gray-300 text-sm">{social.engagement_tips}</p>
        </div>
      )}
    </div>
  )
}

// Main component
export default function Home() {
  const [topic, setTopic] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<ContentResult | null>(null)
  const [recentTopics, setRecentTopics] = useState<string[]>([])

  const handleGenerate = async (inputTopic?: string) => {
    const topicToGenerate = inputTopic || topic
    if (!topicToGenerate.trim()) {
      setError("Please enter a topic")
      return
    }

    setLoading(true)
    setError(null)
    setResponse(null)
    setLoadingStage(0)

    // Simulate loading stages
    const stageInterval = setInterval(() => {
      setLoadingStage(prev => Math.min(prev + 1, 3))
    }, 1500)

    try {
      const result = await callAIAgent(topicToGenerate, CONTENT_COORDINATOR_AGENT_ID)

      clearInterval(stageInterval)

      if (result.success && result.response.status === 'success') {
        const contentResult = result.response.result as ContentResult
        setResponse(contentResult)

        // Add to recent topics (max 3)
        setRecentTopics(prev => {
          const updated = [topicToGenerate, ...prev.filter(t => t !== topicToGenerate)]
          return updated.slice(0, 3)
        })
      } else {
        setError(result.response.message || 'Failed to generate content')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      clearInterval(stageInterval)
      setLoading(false)
      setLoadingStage(0)
    }
  }

  const handleNewTopic = () => {
    setResponse(null)
    setTopic("")
    setError(null)
  }

  const handleSelectRecentTopic = (selectedTopic: string) => {
    setTopic(selectedTopic)
    handleGenerate(selectedTopic)
  }

  // Input state (no results yet)
  if (!response && !loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-6">
        <Card className="w-full max-w-2xl bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Edit className="h-8 w-8 text-[#ff6b6b]" />
              <CardTitle className="text-3xl font-bold text-white">Content Suite</CardTitle>
            </div>
            <p className="text-gray-400">Generate comprehensive content for your topic</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Input
                type="text"
                placeholder="Enter your topic (e.g., Future of Remote Work)"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleGenerate()
                  }
                }}
                className="h-12 text-lg bg-[#1a1a2e] border-gray-700 text-white placeholder:text-gray-500"
              />
              <Button
                onClick={() => handleGenerate()}
                disabled={!topic.trim()}
                className="w-full h-12 text-lg bg-[#ff6b6b] hover:bg-[#ff5252] text-white font-semibold"
              >
                Generate Content
              </Button>
            </div>

            {error && (
              <div className="bg-red-950/50 border border-red-800 rounded-lg p-4">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <RecentTopics topics={recentTopics} onSelect={handleSelectRecentTopic} />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-6">
        <Card className="w-full max-w-2xl bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700">
          <CardContent className="py-8">
            <LoadingStates stage={loadingStage} />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Results state
  return (
    <div className="min-h-screen bg-[#1a1a2e] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Edit className="h-6 w-6 text-[#ff6b6b]" />
              <h1 className="text-2xl font-bold text-white">Content Suite</h1>
            </div>
            <p className="text-gray-400">Topic: <span className="text-white font-medium">{response?.topic}</span></p>
          </div>
          <Button
            onClick={handleNewTopic}
            variant="outline"
            className="border-[#ff6b6b] text-[#ff6b6b] hover:bg-[#ff6b6b] hover:text-white"
          >
            New Topic
          </Button>
        </div>

        {/* Tabs */}
        <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700">
          <CardContent className="p-6">
            <Tabs defaultValue="blog" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-[#1a1a2e] mb-6">
                <TabsTrigger value="blog" className="flex items-center gap-2 data-[state=active]:bg-[#ff6b6b] data-[state=active]:text-white">
                  <FileText className="h-4 w-4" />
                  Blog
                </TabsTrigger>
                <TabsTrigger value="x" className="flex items-center gap-2 data-[state=active]:bg-[#ff6b6b] data-[state=active]:text-white">
                  <Hash className="h-4 w-4" />
                  X
                </TabsTrigger>
                <TabsTrigger value="linkedin" className="flex items-center gap-2 data-[state=active]:bg-[#ff6b6b] data-[state=active]:text-white">
                  <Users className="h-4 w-4" />
                  LinkedIn
                </TabsTrigger>
                <TabsTrigger value="reddit" className="flex items-center gap-2 data-[state=active]:bg-[#ff6b6b] data-[state=active]:text-white">
                  <MessageCircle className="h-4 w-4" />
                  Reddit
                </TabsTrigger>
              </TabsList>

              <TabsContent value="blog" className="mt-0">
                {response?.content_package.blog && (
                  <BlogTab blog={response.content_package.blog} />
                )}
              </TabsContent>

              <TabsContent value="x" className="mt-0">
                {response?.content_package.social && (
                  <XTab social={response.content_package.social} />
                )}
              </TabsContent>

              <TabsContent value="linkedin" className="mt-0">
                {response?.content_package.social && (
                  <LinkedInTab social={response.content_package.social} />
                )}
              </TabsContent>

              <TabsContent value="reddit" className="mt-0">
                {response?.content_package.social && (
                  <RedditTab social={response.content_package.social} />
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
