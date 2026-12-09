// Built by scripts/generate-tools.ts from src/generated/raw and src/overrides. Do not edit.
import type { SharedDefs } from "../../tool-types";

import mapi_AudienceCondition from "./mapi/AudienceCondition";
import mapi_AudienceRequest from "./mapi/AudienceRequest";
import mapi_AudienceTrigger from "./mapi/AudienceTrigger";
import mapi_BrandingOverrides from "./mapi/BrandingOverrides";
import mapi_BroadcastRequest from "./mapi/BroadcastRequest";
import mapi_ChannelGroupRequest from "./mapi/ChannelGroupRequest";
import mapi_ChannelGroupRuleRequest from "./mapi/ChannelGroupRuleRequest";
import mapi_ChatChannelSettings from "./mapi/ChatChannelSettings";
import mapi_ChatTemplate from "./mapi/ChatTemplate";
import mapi_Condition from "./mapi/Condition";
import mapi_ConditionGroup from "./mapi/ConditionGroup";
import mapi_ConditionGroupAllMatch from "./mapi/ConditionGroupAllMatch";
import mapi_ConditionGroupAnyMatch from "./mapi/ConditionGroupAnyMatch";
import mapi_DelayTimeWindow from "./mapi/DelayTimeWindow";
import mapi_Duration from "./mapi/Duration";
import mapi_DynamicAudienceRequest from "./mapi/DynamicAudienceRequest";
import mapi_EmailButtonSetBlock from "./mapi/EmailButtonSetBlock";
import mapi_EmailButtonSetBlockButton from "./mapi/EmailButtonSetBlockButton";
import mapi_EmailChannelSettings from "./mapi/EmailChannelSettings";
import mapi_EmailDividerBlock from "./mapi/EmailDividerBlock";
import mapi_EmailHtmlBlock from "./mapi/EmailHtmlBlock";
import mapi_EmailImageBlock from "./mapi/EmailImageBlock";
import mapi_EmailLayoutRequest from "./mapi/EmailLayoutRequest";
import mapi_EmailMarkdownBlock from "./mapi/EmailMarkdownBlock";
import mapi_EmailPartialBlock from "./mapi/EmailPartialBlock";
import mapi_EmailTemplate from "./mapi/EmailTemplate";
import mapi_EmailVisualBlocks from "./mapi/EmailVisualBlocks";
import mapi_ExitCriteria from "./mapi/ExitCriteria";
import mapi_ExitCriteriaIntegrationSourceEvent from "./mapi/ExitCriteriaIntegrationSourceEvent";
import mapi_GoalCompletedEvent from "./mapi/GoalCompletedEvent";
import mapi_GoalCondition from "./mapi/GoalCondition";
import mapi_GoalRequest from "./mapi/GoalRequest";
import mapi_GuideActivationUrlPattern from "./mapi/GuideActivationUrlPattern";
import mapi_GuideRequest from "./mapi/GuideRequest";
import mapi_GuideStep from "./mapi/GuideStep";
import mapi_InAppFeedChannelSettings from "./mapi/InAppFeedChannelSettings";
import mapi_InAppFeedTemplate from "./mapi/InAppFeedTemplate";
import mapi_InlineIdentifyUserRequest from "./mapi/InlineIdentifyUserRequest";
import mapi_MessageTypeBooleanField from "./mapi/MessageTypeBooleanField";
import mapi_MessageTypeButtonField from "./mapi/MessageTypeButtonField";
import mapi_MessageTypeColorField from "./mapi/MessageTypeColorField";
import mapi_MessageTypeImageField from "./mapi/MessageTypeImageField";
import mapi_MessageTypeJsonField from "./mapi/MessageTypeJsonField";
import mapi_MessageTypeListField from "./mapi/MessageTypeListField";
import mapi_MessageTypeMarkdownField from "./mapi/MessageTypeMarkdownField";
import mapi_MessageTypeMultiSelectField from "./mapi/MessageTypeMultiSelectField";
import mapi_MessageTypeNumberField from "./mapi/MessageTypeNumberField";
import mapi_MessageTypeRequest from "./mapi/MessageTypeRequest";
import mapi_MessageTypeSelectField from "./mapi/MessageTypeSelectField";
import mapi_MessageTypeTextField from "./mapi/MessageTypeTextField";
import mapi_MessageTypeTextareaField from "./mapi/MessageTypeTextareaField";
import mapi_MessageTypeUrlField from "./mapi/MessageTypeUrlField";
import mapi_MessageTypeVariant from "./mapi/MessageTypeVariant";
import mapi_PartialRequest from "./mapi/PartialRequest";
import mapi_PushChannelSettings from "./mapi/PushChannelSettings";
import mapi_PushTemplate from "./mapi/PushTemplate";
import mapi_RecipientReference from "./mapi/RecipientReference";
import mapi_RequestTemplate from "./mapi/RequestTemplate";
import mapi_ReusableRequestRequest from "./mapi/ReusableRequestRequest";
import mapi_ReusableRequestSettings from "./mapi/ReusableRequestSettings";
import mapi_SendWindow from "./mapi/SendWindow";
import mapi_SmsChannelSettings from "./mapi/SmsChannelSettings";
import mapi_SmsTemplate from "./mapi/SmsTemplate";
import mapi_SourceEventTrigger from "./mapi/SourceEventTrigger";
import mapi_SourcePreprocessScript from "./mapi/SourcePreprocessScript";
import mapi_SourceRequest from "./mapi/SourceRequest";
import mapi_StaticAudienceRequest from "./mapi/StaticAudienceRequest";
import mapi_TriggerParameters from "./mapi/TriggerParameters";
import mapi_WebhookTemplate from "./mapi/WebhookTemplate";
import mapi_WorkflowAIAgentStep from "./mapi/WorkflowAIAgentStep";
import mapi_WorkflowBatchStep from "./mapi/WorkflowBatchStep";
import mapi_WorkflowBranchStep from "./mapi/WorkflowBranchStep";
import mapi_WorkflowChatStep from "./mapi/WorkflowChatStep";
import mapi_WorkflowDelayStep from "./mapi/WorkflowDelayStep";
import mapi_WorkflowEmailStep from "./mapi/WorkflowEmailStep";
import mapi_WorkflowFetchStep from "./mapi/WorkflowFetchStep";
import mapi_WorkflowInAppFeedStep from "./mapi/WorkflowInAppFeedStep";
import mapi_WorkflowInAppGuideStep from "./mapi/WorkflowInAppGuideStep";
import mapi_WorkflowPushStep from "./mapi/WorkflowPushStep";
import mapi_WorkflowRandomCohortStep from "./mapi/WorkflowRandomCohortStep";
import mapi_WorkflowRandomCohortStepBranch from "./mapi/WorkflowRandomCohortStepBranch";
import mapi_WorkflowRequest from "./mapi/WorkflowRequest";
import mapi_WorkflowSmsStep from "./mapi/WorkflowSmsStep";
import mapi_WorkflowStep from "./mapi/WorkflowStep";
import mapi_WorkflowThrottleStep from "./mapi/WorkflowThrottleStep";
import mapi_WorkflowTriggerEvents from "./mapi/WorkflowTriggerEvents";
import mapi_WorkflowTriggerWorkflowStep from "./mapi/WorkflowTriggerWorkflowStep";
import mapi_WorkflowUpdateDataStep from "./mapi/WorkflowUpdateDataStep";
import mapi_WorkflowUpdateObjectStep from "./mapi/WorkflowUpdateObjectStep";
import mapi_WorkflowUpdateTenantStep from "./mapi/WorkflowUpdateTenantStep";
import mapi_WorkflowUpdateUserStep from "./mapi/WorkflowUpdateUserStep";
import mapi_WorkflowWaitForEventAudienceEvent from "./mapi/WorkflowWaitForEventAudienceEvent";
import mapi_WorkflowWaitForEventIntegrationSourceEvent from "./mapi/WorkflowWaitForEventIntegrationSourceEvent";
import mapi_WorkflowWaitForEventMessageEvent from "./mapi/WorkflowWaitForEventMessageEvent";
import mapi_WorkflowWaitForEventRecipientEvent from "./mapi/WorkflowWaitForEventRecipientEvent";
import mapi_WorkflowWaitForEventStep from "./mapi/WorkflowWaitForEventStep";
import mapi_WorkflowWaitForEventWorkflowEvent from "./mapi/WorkflowWaitForEventWorkflowEvent";
import mapi_WorkflowWebhookStep from "./mapi/WorkflowWebhookStep";
import api_AWSSNSPushChannelDataDevicesOnly from "./api/AWSSNSPushChannelDataDevicesOnly";
import api_AWSSNSPushChannelDataTargetARNsOnly from "./api/AWSSNSPushChannelDataTargetARNsOnly";
import api_AudienceMemberRequest from "./api/AudienceMemberRequest";
import api_BulkPreferenceSetRequest from "./api/BulkPreferenceSetRequest";
import api_BulkSetObjectRequest from "./api/BulkSetObjectRequest";
import api_Condition from "./api/Condition";
import api_DiscordChannelConnection from "./api/DiscordChannelConnection";
import api_DiscordChannelData from "./api/DiscordChannelData";
import api_DiscordIncomingWebhookConnection from "./api/DiscordIncomingWebhookConnection";
import api_IdentifyUserRequest from "./api/IdentifyUserRequest";
import api_InlineChannelDataRequest from "./api/InlineChannelDataRequest";
import api_InlineIdentifyObjectRequest from "./api/InlineIdentifyObjectRequest";
import api_InlineIdentifyUserRequest from "./api/InlineIdentifyUserRequest";
import api_InlinePreferenceSetRequest from "./api/InlinePreferenceSetRequest";
import api_InlineTenantRequest from "./api/InlineTenantRequest";
import api_MsTeamsChannelData from "./api/MsTeamsChannelData";
import api_MsTeamsIncomingWebhookConnection from "./api/MsTeamsIncomingWebhookConnection";
import api_MsTeamsTokenConnection from "./api/MsTeamsTokenConnection";
import api_OneSignalChannelDataPlayerIdsOnly from "./api/OneSignalChannelDataPlayerIdsOnly";
import api_PreferenceSetChannelSetting from "./api/PreferenceSetChannelSetting";
import api_PreferenceSetChannelTypeSetting from "./api/PreferenceSetChannelTypeSetting";
import api_PreferenceSetChannelTypes from "./api/PreferenceSetChannelTypes";
import api_PreferenceSetChannels from "./api/PreferenceSetChannels";
import api_PreferenceSetCommercialSubscribedSetting from "./api/PreferenceSetCommercialSubscribedSetting";
import api_PreferenceSetRequest from "./api/PreferenceSetRequest";
import api_PreferenceSetWorkflowCategorySetting from "./api/PreferenceSetWorkflowCategorySetting";
import api_PushChannelDataDevicesOnly from "./api/PushChannelDataDevicesOnly";
import api_PushChannelDataTokensOnly from "./api/PushChannelDataTokensOnly";
import api_RecipientReference from "./api/RecipientReference";
import api_RecipientRequest from "./api/RecipientRequest";
import api_ScheduleRepeatRule from "./api/ScheduleRepeatRule";
import api_SetObjectRequest from "./api/SetObjectRequest";
import api_SetTenantRequest from "./api/SetTenantRequest";
import api_SlackChannelData from "./api/SlackChannelData";
import api_SlackIncomingWebhookConnection from "./api/SlackIncomingWebhookConnection";
import api_SlackTokenConnection from "./api/SlackTokenConnection";
import api_TenantRequest from "./api/TenantRequest";

/** Schema definitions shared by the built tools' full schemas. */
export const sharedDefs: SharedDefs = {
  mapi: {
    "AudienceCondition": mapi_AudienceCondition,
    "AudienceRequest": mapi_AudienceRequest,
    "AudienceTrigger": mapi_AudienceTrigger,
    "BrandingOverrides": mapi_BrandingOverrides,
    "BroadcastRequest": mapi_BroadcastRequest,
    "ChannelGroupRequest": mapi_ChannelGroupRequest,
    "ChannelGroupRuleRequest": mapi_ChannelGroupRuleRequest,
    "ChatChannelSettings": mapi_ChatChannelSettings,
    "ChatTemplate": mapi_ChatTemplate,
    "Condition": mapi_Condition,
    "ConditionGroup": mapi_ConditionGroup,
    "ConditionGroupAllMatch": mapi_ConditionGroupAllMatch,
    "ConditionGroupAnyMatch": mapi_ConditionGroupAnyMatch,
    "DelayTimeWindow": mapi_DelayTimeWindow,
    "Duration": mapi_Duration,
    "DynamicAudienceRequest": mapi_DynamicAudienceRequest,
    "EmailButtonSetBlock": mapi_EmailButtonSetBlock,
    "EmailButtonSetBlockButton": mapi_EmailButtonSetBlockButton,
    "EmailChannelSettings": mapi_EmailChannelSettings,
    "EmailDividerBlock": mapi_EmailDividerBlock,
    "EmailHtmlBlock": mapi_EmailHtmlBlock,
    "EmailImageBlock": mapi_EmailImageBlock,
    "EmailLayoutRequest": mapi_EmailLayoutRequest,
    "EmailMarkdownBlock": mapi_EmailMarkdownBlock,
    "EmailPartialBlock": mapi_EmailPartialBlock,
    "EmailTemplate": mapi_EmailTemplate,
    "EmailVisualBlocks": mapi_EmailVisualBlocks,
    "ExitCriteria": mapi_ExitCriteria,
    "ExitCriteriaIntegrationSourceEvent": mapi_ExitCriteriaIntegrationSourceEvent,
    "GoalCompletedEvent": mapi_GoalCompletedEvent,
    "GoalCondition": mapi_GoalCondition,
    "GoalRequest": mapi_GoalRequest,
    "GuideActivationUrlPattern": mapi_GuideActivationUrlPattern,
    "GuideRequest": mapi_GuideRequest,
    "GuideStep": mapi_GuideStep,
    "InAppFeedChannelSettings": mapi_InAppFeedChannelSettings,
    "InAppFeedTemplate": mapi_InAppFeedTemplate,
    "InlineIdentifyUserRequest": mapi_InlineIdentifyUserRequest,
    "MessageTypeBooleanField": mapi_MessageTypeBooleanField,
    "MessageTypeButtonField": mapi_MessageTypeButtonField,
    "MessageTypeColorField": mapi_MessageTypeColorField,
    "MessageTypeImageField": mapi_MessageTypeImageField,
    "MessageTypeJsonField": mapi_MessageTypeJsonField,
    "MessageTypeListField": mapi_MessageTypeListField,
    "MessageTypeMarkdownField": mapi_MessageTypeMarkdownField,
    "MessageTypeMultiSelectField": mapi_MessageTypeMultiSelectField,
    "MessageTypeNumberField": mapi_MessageTypeNumberField,
    "MessageTypeRequest": mapi_MessageTypeRequest,
    "MessageTypeSelectField": mapi_MessageTypeSelectField,
    "MessageTypeTextField": mapi_MessageTypeTextField,
    "MessageTypeTextareaField": mapi_MessageTypeTextareaField,
    "MessageTypeUrlField": mapi_MessageTypeUrlField,
    "MessageTypeVariant": mapi_MessageTypeVariant,
    "PartialRequest": mapi_PartialRequest,
    "PushChannelSettings": mapi_PushChannelSettings,
    "PushTemplate": mapi_PushTemplate,
    "RecipientReference": mapi_RecipientReference,
    "RequestTemplate": mapi_RequestTemplate,
    "ReusableRequestRequest": mapi_ReusableRequestRequest,
    "ReusableRequestSettings": mapi_ReusableRequestSettings,
    "SendWindow": mapi_SendWindow,
    "SmsChannelSettings": mapi_SmsChannelSettings,
    "SmsTemplate": mapi_SmsTemplate,
    "SourceEventTrigger": mapi_SourceEventTrigger,
    "SourcePreprocessScript": mapi_SourcePreprocessScript,
    "SourceRequest": mapi_SourceRequest,
    "StaticAudienceRequest": mapi_StaticAudienceRequest,
    "TriggerParameters": mapi_TriggerParameters,
    "WebhookTemplate": mapi_WebhookTemplate,
    "WorkflowAIAgentStep": mapi_WorkflowAIAgentStep,
    "WorkflowBatchStep": mapi_WorkflowBatchStep,
    "WorkflowBranchStep": mapi_WorkflowBranchStep,
    "WorkflowChatStep": mapi_WorkflowChatStep,
    "WorkflowDelayStep": mapi_WorkflowDelayStep,
    "WorkflowEmailStep": mapi_WorkflowEmailStep,
    "WorkflowFetchStep": mapi_WorkflowFetchStep,
    "WorkflowInAppFeedStep": mapi_WorkflowInAppFeedStep,
    "WorkflowInAppGuideStep": mapi_WorkflowInAppGuideStep,
    "WorkflowPushStep": mapi_WorkflowPushStep,
    "WorkflowRandomCohortStep": mapi_WorkflowRandomCohortStep,
    "WorkflowRandomCohortStepBranch": mapi_WorkflowRandomCohortStepBranch,
    "WorkflowRequest": mapi_WorkflowRequest,
    "WorkflowSmsStep": mapi_WorkflowSmsStep,
    "WorkflowStep": mapi_WorkflowStep,
    "WorkflowThrottleStep": mapi_WorkflowThrottleStep,
    "WorkflowTriggerEvents": mapi_WorkflowTriggerEvents,
    "WorkflowTriggerWorkflowStep": mapi_WorkflowTriggerWorkflowStep,
    "WorkflowUpdateDataStep": mapi_WorkflowUpdateDataStep,
    "WorkflowUpdateObjectStep": mapi_WorkflowUpdateObjectStep,
    "WorkflowUpdateTenantStep": mapi_WorkflowUpdateTenantStep,
    "WorkflowUpdateUserStep": mapi_WorkflowUpdateUserStep,
    "WorkflowWaitForEventAudienceEvent": mapi_WorkflowWaitForEventAudienceEvent,
    "WorkflowWaitForEventIntegrationSourceEvent": mapi_WorkflowWaitForEventIntegrationSourceEvent,
    "WorkflowWaitForEventMessageEvent": mapi_WorkflowWaitForEventMessageEvent,
    "WorkflowWaitForEventRecipientEvent": mapi_WorkflowWaitForEventRecipientEvent,
    "WorkflowWaitForEventStep": mapi_WorkflowWaitForEventStep,
    "WorkflowWaitForEventWorkflowEvent": mapi_WorkflowWaitForEventWorkflowEvent,
    "WorkflowWebhookStep": mapi_WorkflowWebhookStep,
  },
  api: {
    "AWSSNSPushChannelDataDevicesOnly": api_AWSSNSPushChannelDataDevicesOnly,
    "AWSSNSPushChannelDataTargetARNsOnly": api_AWSSNSPushChannelDataTargetARNsOnly,
    "AudienceMemberRequest": api_AudienceMemberRequest,
    "BulkPreferenceSetRequest": api_BulkPreferenceSetRequest,
    "BulkSetObjectRequest": api_BulkSetObjectRequest,
    "Condition": api_Condition,
    "DiscordChannelConnection": api_DiscordChannelConnection,
    "DiscordChannelData": api_DiscordChannelData,
    "DiscordIncomingWebhookConnection": api_DiscordIncomingWebhookConnection,
    "IdentifyUserRequest": api_IdentifyUserRequest,
    "InlineChannelDataRequest": api_InlineChannelDataRequest,
    "InlineIdentifyObjectRequest": api_InlineIdentifyObjectRequest,
    "InlineIdentifyUserRequest": api_InlineIdentifyUserRequest,
    "InlinePreferenceSetRequest": api_InlinePreferenceSetRequest,
    "InlineTenantRequest": api_InlineTenantRequest,
    "MsTeamsChannelData": api_MsTeamsChannelData,
    "MsTeamsIncomingWebhookConnection": api_MsTeamsIncomingWebhookConnection,
    "MsTeamsTokenConnection": api_MsTeamsTokenConnection,
    "OneSignalChannelDataPlayerIdsOnly": api_OneSignalChannelDataPlayerIdsOnly,
    "PreferenceSetChannelSetting": api_PreferenceSetChannelSetting,
    "PreferenceSetChannelTypeSetting": api_PreferenceSetChannelTypeSetting,
    "PreferenceSetChannelTypes": api_PreferenceSetChannelTypes,
    "PreferenceSetChannels": api_PreferenceSetChannels,
    "PreferenceSetCommercialSubscribedSetting": api_PreferenceSetCommercialSubscribedSetting,
    "PreferenceSetRequest": api_PreferenceSetRequest,
    "PreferenceSetWorkflowCategorySetting": api_PreferenceSetWorkflowCategorySetting,
    "PushChannelDataDevicesOnly": api_PushChannelDataDevicesOnly,
    "PushChannelDataTokensOnly": api_PushChannelDataTokensOnly,
    "RecipientReference": api_RecipientReference,
    "RecipientRequest": api_RecipientRequest,
    "ScheduleRepeatRule": api_ScheduleRepeatRule,
    "SetObjectRequest": api_SetObjectRequest,
    "SetTenantRequest": api_SetTenantRequest,
    "SlackChannelData": api_SlackChannelData,
    "SlackIncomingWebhookConnection": api_SlackIncomingWebhookConnection,
    "SlackTokenConnection": api_SlackTokenConnection,
    "TenantRequest": api_TenantRequest,
  },
};
