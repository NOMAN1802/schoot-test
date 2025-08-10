import { useState, useEffect } from "react";
import { Question, Answer, QuestionType } from "@/types/assessment.types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface QuestionCardProps {
  question: Question;
  currentAnswer: Answer | undefined;
  onAnswerChange: (answer: Answer) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export function QuestionCard({
  question,
  currentAnswer,
  onAnswerChange,
  onNext,
  onPrevious,
  isFirst,
  isLast,
}: QuestionCardProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [textAnswer, setTextAnswer] = useState<string>("");
  
  // Initialize state from currentAnswer if it exists
  useEffect(() => {
    if (currentAnswer) {
      if (currentAnswer.selectedOptions) {
        setSelectedOptions(currentAnswer.selectedOptions);
      }
      if (currentAnswer.textAnswer) {
        setTextAnswer(currentAnswer.textAnswer);
      }
    }
  }, [currentAnswer]);

  const handleSingleChoiceChange = (optionId: string) => {
    setSelectedOptions([optionId]);
    onAnswerChange({
      questionId: question.id,
      selectedOptions: [optionId],
    });
  };

  const handleMultipleChoiceChange = (optionId: string, checked: boolean) => {
    const newSelectedOptions = checked
      ? [...selectedOptions, optionId]
      : selectedOptions.filter((id) => id !== optionId);
    
    setSelectedOptions(newSelectedOptions);
    onAnswerChange({
      questionId: question.id,
      selectedOptions: newSelectedOptions,
    });
  };

  const handleTextAnswerChange = (text: string) => {
    setTextAnswer(text);
    onAnswerChange({
      questionId: question.id,
      textAnswer: text,
    });
  };

  const renderQuestionInput = () => {
    switch (question.type) {
      case "single_choice":
        return (
          <RadioGroup
            value={selectedOptions[0] || ""}
            onValueChange={handleSingleChoiceChange}
            className="space-y-3"
          >
            {question.options.map((option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <RadioGroupItem value={option.id} id={option.id} />
                <Label htmlFor={option.id} className="text-base">
                  {option.text}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );
      case "multiple_choice":
        return (
          <div className="space-y-3">
            {question.options.map((option) => (
              <div key={option.id} className="flex items-start space-x-2">
                <Checkbox
                  id={option.id}
                  checked={selectedOptions.includes(option.id)}
                  onCheckedChange={(checked) =>
                    handleMultipleChoiceChange(option.id, checked === true)
                  }
                />
                <Label htmlFor={option.id} className="text-base leading-tight">
                  {option.text}
                </Label>
              </div>
            ))}
          </div>
        );
      case "text_input":
        return (
          <Textarea
            placeholder="Type your answer here..."
            value={textAnswer}
            onChange={(e) => handleTextAnswerChange(e.target.value)}
            className="min-h-[150px]"
          />
        );
      default:
        return <p>Invalid question type</p>;
    }
  };

  const isAnswered = () => {
    if (question.type === "text_input") {
      return textAnswer.trim().length > 0;
    }
    return selectedOptions.length > 0;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl leading-tight">{question.text}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {renderQuestionInput()}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between pt-4">
        <Button 
          variant="outline" 
          onClick={onPrevious} 
          disabled={isFirst}
        >
          Previous
        </Button>
        <Button 
          onClick={onNext} 
          disabled={!isAnswered()}
        >
          {isLast ? "Submit" : "Next"}
        </Button>
      </CardFooter>
    </Card>
  );
}