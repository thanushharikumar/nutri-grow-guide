import { Link } from "react-router-dom";
import { Leaf, TrendingUp, Shield, Users, ArrowRight, CheckCircle } from "lucide-react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import heroImage from "@/assets/hero-agriculture.jpg";

const Home = () => {
  const features = [
    {
      icon: <Leaf className="h-8 w-8 text-primary" />,
      title: "Soil Data Inputs",
      description: "Review SoilGrids estimates and Soil Health Card OCR; confirm measurements and units with a soil test."
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-earth" />,
      title: "Crop Image Screening",
      description: "Experimental color-pattern screening that should not be treated as a crop diagnosis."
    },
    {
      icon: <Shield className="h-8 w-8 text-primary-glow" />,
      title: "Weather Integration",
      description: "Optional weather inputs adjust the rule-based calculation; they are not validated timing advice."
    },
    {
      icon: <Users className="h-8 w-8 text-earth" />,
      title: "Calculation Transparency",
      description: "Inspect the nutrient inputs and multipliers; farm outcomes and environmental impact have not been measured."
    }
  ];

  const benefits = [
    "Enter soil measurements or use available location data",
    "Review the rule-based nutrient calculation trace",
    "See weather factors used by the current calculation",
    "Compare SHC and SoilGrids pH when both sources are available",
    "Treat all outputs as prototype estimates, not agronomic advice"
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 lg:py-32">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
          style={{ backgroundImage: `url(${heroImage})` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-hero/80"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Sustainable Fertilizer
              <span className="block text-primary-glow">Usage Optimizer</span>
            </h1>
            <p className="text-xl lg:text-2xl mb-8 text-white/90 leading-relaxed">
              Explore soil and weather inputs with a transparent, rule-based fertilizer calculation.
              Outputs are prototype estimates and have not been validated in field trials.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/recommendation">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-glow transition-all duration-300 hover:shadow-strong hover:scale-105">
                  Get Smart Recommendations
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/about">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/40 bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
                >
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Soil and Weather Data Tools
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The app combines selected data sources with explicit calculation rules. It does not provide
              a field-validated fertilizer advisory.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-card border-border shadow-soft hover:shadow-medium transition-all duration-300 hover:scale-105">
                <CardContent className="p-6 text-center">
                  <div className="mb-4 flex justify-center">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-card-foreground mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-subtle">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
                Inspect the Calculation
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Review the input values and multipliers used by the rule-based calculation.
                Optional image screening is separate and does not change the nutrient quantities.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="h-6 w-6 text-primary flex-shrink-0" />
                    <span className="text-foreground font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <Card className="bg-gradient-primary text-primary-foreground shadow-strong">
                <CardContent className="p-8">
                  <div className="text-center">
                    <div className="text-2xl lg:text-3xl font-bold mb-2">Model evaluation</div>
                    <div className="text-lg mb-4">Classifier not used by active recommender</div>
                    <div className="text-sm opacity-90">
                      It predicts fertilizer names and scored below the majority-class baseline.
                    </div>
                  </div>
                  
                  <div className="mt-8 grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold">14.56%</div>
                      <div className="text-sm opacity-90">Classifier test accuracy</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">14.88%</div>
                      <div className="text-sm opacity-90">Majority baseline</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
            Explore the Recommendation Prototype
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Review the calculation trace and verify soil measurements and units before interpreting results.
          </p>
          <Link to="/recommendation">
            <Button size="lg" className="bg-gradient-primary text-primary-foreground shadow-glow hover:shadow-strong transition-all duration-300 hover:scale-105">
              Start Your Analysis
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default Home;