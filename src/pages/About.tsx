import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Leaf, Target, Users, Award, Brain, Zap } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: <Leaf className="h-8 w-8 text-primary" />,
      title: "Sustainability First",
      description: "The prototype exposes rule-based inputs and adjustments; its environmental impact has not been measured."
    },
    {
      icon: <Brain className="h-8 w-8 text-earth" />,
      title: "Transparent Calculations",
      description: "Nutrient quantities come from fixed multipliers and crop baseline values. They are not produced by the trained classifier or validated agronomic rules."
    },
    {
      icon: <Users className="h-8 w-8 text-primary-glow" />,
      title: "Farmer-Centric",
      description: "The prototype is designed for input review and feedback; practical outcomes in real farming conditions have not been evaluated."
    }
  ];

  const features = [
    {
      icon: <Target className="h-6 w-6 text-primary" />,
      title: "Rule-Based Estimate",
      description: "A prototype estimate using the selected crop baseline and entered soil measurements."
    },
    {
      icon: <Zap className="h-6 w-6 text-earth" />,
      title: "Weather Context",
      description: "Available weather values adjust the prototype calculation; timing advice is not field-validated."
    },
    {
      icon: <Brain className="h-6 w-6 text-primary-glow" />,
      title: "Experimental Image Screening",
      description: "A color-pattern heuristic flags possible visual symptoms; it is not a diagnosis and does not change nutrient quantities."
    },
    {
      icon: <Award className="h-6 w-6 text-earth" />,
      title: "Sustainability Scoring",
      description: "A heuristic index is shown for transparency and is not a measured sustainability outcome."
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-hero text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              About Our Platform
            </h1>
            <p className="text-xl leading-relaxed">
              A prototype for exploring soil inputs, weather context, and transparent rule-based fertilizer calculations.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                To make soil inputs and recommendation logic inspectable while developing a safer,
                evidence-backed decision-support prototype. Current calculations are not field-validated advice.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {values.map((value, index) => (
                <Card key={index} className="bg-card border-border shadow-soft hover:shadow-medium transition-all duration-300">
                  <CardHeader className="text-center pb-4">
                    <div className="flex justify-center mb-4">
                      {value.icon}
                    </div>
                    <CardTitle className="text-xl text-card-foreground">
                      {value.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-center leading-relaxed">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-gradient-subtle">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
              How Our Platform Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              The app combines selected external data with explicit rules. Outputs are estimates and have not been validated as agronomic advice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="bg-card border-border shadow-soft hover:shadow-medium transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-3 mb-3">
                    {feature.icon}
                    <h3 className="font-semibold text-card-foreground">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold text-center text-foreground mb-12">
              Technology Stack
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="bg-gradient-primary text-primary-foreground shadow-medium">
                <CardHeader>
                  <CardTitle className="text-xl">Offline Model Evaluation</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li>• Extra Trees predicts fertilizer-name labels, not quantities</li>
                    <li>• 14.56% holdout accuracy vs 14.88% majority baseline</li>
                    <li>• The classifier is not connected to the active recommendation path</li>
                    <li>• Crop-image screening uses a separate experimental heuristic</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-gradient-earth text-earth-foreground shadow-medium">
                <CardHeader>
                  <CardTitle className="text-xl">Data Integration</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li>• SoilGrids spatial soil estimates (availability may vary)</li>
                    <li>• Google Vision text extraction for Soil Health Cards</li>
                    <li>• OpenWeatherMap weather data</li>
                    <li>• Kindwise Crop.health image validation</li>
                    <li>• Integrations are optional and are not all called for every recommendation</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card border-border shadow-soft">
                <CardHeader>
                  <CardTitle className="text-xl text-card-foreground">Calculation Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Crop baseline values and fixed pH, soil, nutrient, and weather multipliers</li>
                    <li>• Calculation trace shows inputs and applied factors</li>
                    <li>• No field or agronomist validation has been completed</li>
                    <li>• Treat outputs as prototype estimates, not application instructions</li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card border-border shadow-soft">
                <CardHeader>
                  <CardTitle className="text-xl text-card-foreground">Platform Features</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• React and TypeScript web interface</li>
                    <li>• Editable soil inputs with source and placeholder warnings</li>
                    <li>• Calculation trace and heuristic index</li>
                    <li>• No measured yield, cost-saving, or sustainability outcomes</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Validation Section */}
      <section className="py-16 bg-gradient-subtle">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
              Current Validation Status
            </h2>
            <p className="text-lg text-muted-foreground mb-12 max-w-3xl mx-auto">
              The offline classifier was evaluated but is not used by the app: it predicts fertilizer-name
              labels, not quantities, and performed below the most-frequent-class baseline.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
              <div className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-primary mb-2">8,000</div>
                <div className="text-muted-foreground">Dataset rows audited</div>
              </div>
              <div className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-earth mb-2">8</div>
                <div className="text-muted-foreground">Classifier input features</div>
              </div>
              <div className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-primary-glow mb-2">14.56%</div>
                <div className="text-muted-foreground">Holdout accuracy vs 14.88% baseline</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;