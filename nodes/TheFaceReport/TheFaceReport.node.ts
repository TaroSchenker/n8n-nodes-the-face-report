import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://thefacereport.com/api/v1';

export class TheFaceReport implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'The Face Report',
		name: 'theFaceReport',
		icon: { light: 'file:theFaceReport.svg', dark: 'file:theFaceReport.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Fetch eyewear, hairstyle and beard recommendations and face shape statistics from The Face Report public API',
		defaults: {
			name: 'The Face Report',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Style Recommendations',
						value: 'getStyleRecommendations',
						description: 'Retrieve eyewear frames, hairstyles, and beard recommendations for a face shape',
						action: 'Get style recommendations for a face shape',
					},
					{
						name: 'Get Face Shape Statistics',
						value: 'getFaceShapeStatistics',
						description: 'Retrieve published aggregate face shape distribution counts and study metadata',
						action: 'Get published face shape statistics',
					},
				],
				default: 'getStyleRecommendations',
			},
			{
				displayName: 'Face Shape',
				name: 'shape',
				type: 'options',
				displayOptions: {
					show: {
						operation: ['getStyleRecommendations'],
					},
				},
				options: [
					{ name: 'Diamond', value: 'diamond' },
					{ name: 'Heart', value: 'heart' },
					{ name: 'Oblong', value: 'oblong' },
					{ name: 'Oval', value: 'oval' },
					{ name: 'Round', value: 'round' },
					{ name: 'Square', value: 'square' },
				],
				default: 'oval',
				required: true,
				description: 'The face shape profile to retrieve style recommendations for',
			},
			{
				displayName: 'Category',
				name: 'category',
				type: 'options',
				displayOptions: {
					show: {
						operation: ['getStyleRecommendations'],
					},
				},
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Eyewear', value: 'eyewear' },
					{ name: 'Hairstyles', value: 'hairstyles' },
					{ name: 'Beards', value: 'beards' },
				],
				default: 'all',
				required: true,
				description: 'Filter recommendations to a single style category or return all categories',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				let requestOptions: IHttpRequestOptions;

				if (operation === 'getStyleRecommendations') {
					const shape = this.getNodeParameter('shape', i) as string;
					const category = this.getNodeParameter('category', i) as string;
					requestOptions = {
						method: 'GET',
						url: `${BASE_URL}/face-shape-styles`,
						qs: {
							shape,
							category,
						},
						headers: {
							Accept: 'application/json',
						},
						json: true,
					};
				} else if (operation === 'getFaceShapeStatistics') {
					requestOptions = {
						method: 'GET',
						url: `${BASE_URL}/face-shape-stats`,
						headers: {
							Accept: 'application/json',
						},
						json: true,
					};
				} else {
					throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
				}

				const response = (await this.helpers.httpRequest(requestOptions)) as IDataObject;
				returnData.push({
					json: response,
					pairedItem: { item: i },
				});
			} catch (error) {
				if (this.continueOnFail()) {
					const message = error instanceof Error ? error.message : String(error);
					returnData.push({
						json: {
							error: message,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
