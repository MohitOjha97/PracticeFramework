declare module 'multiple-cucumber-html-reporter' {
    interface MetadataBrowser {
        name: string;
        version: string;
    }

    interface MetadataPlatform {
        name: string;
        version: string;
    }

    interface Metadata {
        browser?: MetadataBrowser;
        device?: string;
        platform?: MetadataPlatform;
    }

    interface CustomDataEntry {
        label: string;
        value: string;
    }

    interface CustomData {
        title: string;
        data: CustomDataEntry[];
    }

    interface GenerateOptions {
        jsonDir: string;
        reportPath: string;
        reportName?: string;
        pageTitle?: string;
        pageFooter?: string;
        metadata?: Metadata;
        customData?: CustomData;
        saveCollectedJSON?: boolean;
        openReportInBrowser?: boolean;
        disableLog?: boolean;
        displayDuration?: boolean;
        durationInMS?: boolean;
    }

    export function generate(options: GenerateOptions): void;
}