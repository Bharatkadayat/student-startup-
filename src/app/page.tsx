
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lightbulb, Users, Cpu, BarChart3 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-var(--header-height,100px)-var(--footer-height,100px))]"> {/* Adjust height based on actual header/footer */}
      {/* Hero Section */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container mx-auto px-4 text-center">
          <Image 
            src="https://placehold.co/180x60.png?text=NexusLogo" 
            alt="Nexus Incubate Logo" 
            width={180} 
            height={60} 
            className="mx-auto mb-8 rounded"
            data-ai-hint="logo brand"
          />
          <h1 className="text-4xl md:text-6xl font-bold text-primary mb-6">
            Welcome to Nexus Incubate
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
            Your Ideas, Our Guidance, Future Success. <br />
            Transforming innovative student concepts into thriving startups.
          </p>
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-shadow">
            <Link href="/login">Get Started</Link>
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-semibold text-center mb-12">Why Choose Nexus Incubate?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="items-center text-center">
                <div className="p-3 bg-primary/10 rounded-full mb-3">
                  <Lightbulb className="h-10 w-10 text-primary" />
                </div>
                <CardTitle>Idea Submission</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">Easily submit your groundbreaking startup ideas through our streamlined platform.</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="items-center text-center">
                <div className="p-3 bg-accent/10 rounded-full mb-3">
                  <Users className="h-10 w-10 text-accent" />
                </div>
                <CardTitle>Expert Mentorship</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">Receive invaluable feedback and guidance from experienced industry mentors.</p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="items-center text-center">
                <div className="p-3 bg-secondary/20 rounded-full mb-3">
                 <Cpu className="h-10 w-10 text-secondary-foreground" /> {/* Using Cpu as a stand-in for AI */}
                </div>
                <CardTitle>AI-Powered Analysis</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">Leverage cutting-edge AI for initial insights and analysis of your idea's potential.</p>
              </CardContent>
            </Card>
             <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="items-center text-center">
                <div className="p-3 bg-primary/20 rounded-full mb-3">
                 <BarChart3 className="h-10 w-10 text-primary" />
                </div>
                <CardTitle>Structured Growth</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-muted-foreground">Follow a structured pathway to develop your concept from idea to viable business.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-semibold mb-6">Ready to Ignite Your Idea?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Join a community of innovators and take the first step towards building the future.
          </p>
          <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-10 py-6 shadow-lg hover:shadow-xl transition-shadow">
            <Link href="/login">Submit Your Idea Now</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
