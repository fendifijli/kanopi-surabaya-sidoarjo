import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Site } from "@/lib/site.functions";

export function FaqList({ faqs }: { faqs: Site["faqs"] }) {
  return (
    <Accordion type="single" collapsible className="border-t">
      {faqs.map((faq) => (
        <AccordionItem key={faq.id} value={faq.id}>
          <AccordionTrigger className="cursor-pointer gap-6 py-6 text-left font-display text-xl font-normal hover:text-gold-deep hover:no-underline md:text-2xl">
            {faq.question}
          </AccordionTrigger>
          <AccordionContent className="max-w-2xl pb-7 text-base leading-relaxed whitespace-pre-line text-muted-foreground">
            {faq.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
