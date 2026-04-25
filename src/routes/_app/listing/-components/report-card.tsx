import { OctagonAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export function ReportCard() {
  return (
    <Card size="sm" className="shadow-none dark:ring-0">
      <CardContent className="space-y-3">
        <div className="flex items-start gap-3">
          <OctagonAlertIcon className="text-muted-foreground mt-0.5 size-5 shrink-0" />
          <p className="text-muted-foreground text-sm">
            If you believe this listing is fraudulent or contains misleading information, please
            report it.
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="destructive" className="w-full rounded-full">
          <OctagonAlertIcon aria-hidden="true" />
          Report Listing
        </Button>
      </CardFooter>
    </Card>
  );
}
