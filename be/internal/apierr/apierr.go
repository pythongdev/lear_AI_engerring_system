// Package apierr là bản code của hình lỗi chung và bảng tên từ chối → mã trong hợp đồng API
// (docs/product/3-be/openapi.yaml; 01-hop-dong-api.md §3 · §4). Hợp đồng thắng (ADR-084):
// thêm một mã hay một dòng ánh xạ là sửa hợp đồng trước, rồi sửa ở đây; Gate 1g so hai bản.
package apierr

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5/pgconn"
)

// Code là một giá trị của ErrorCode trong hợp đồng.
type Code string

const (
	CodeAttendanceDayAlreadyTicked       Code = "attendance_day_already_ticked"
	CodeAttendanceDayOnLeave             Code = "attendance_day_on_leave"
	CodeAttendanceDayNotLive             Code = "attendance_day_not_live"
	CodeAttendanceDayNotFound            Code = "attendance_day_not_found"
	CodeFavouriteLineNotFound            Code = "favourite_line_not_found"
	CodeFavouriteSetNotFound             Code = "favourite_set_not_found"
	CodeFavouriteLimitReached            Code = "favourite_limit_reached"
	CodeDeliveryAddressLimitReached      Code = "delivery_address_limit_reached"
	CodeDeliveryAddressNotFound          Code = "delivery_address_not_found"
	CodeLeaveDateInPast                  Code = "leave_date_in_past"
	CodeLeaveNoticeDayTaken              Code = "leave_notice_day_taken"
	CodeLeaveDayAttendanceTicked         Code = "leave_day_attendance_ticked"
	CodeLeaveNoticeNotFound              Code = "leave_notice_not_found"
	CodeLeaveNoticeCancelClosed          Code = "leave_notice_cancel_closed"
	CodeArrivalNoticeNotFound            Code = "arrival_notice_not_found"
	CodeArrivalNoticeReplaced            Code = "arrival_notice_replaced"
	CodeMessageRecipientInvalid          Code = "message_recipient_invalid"
	CodeStationMessageNotFound           Code = "station_message_not_found"
	CodeQuickReminderNotFound            Code = "quick_reminder_not_found"
	CodeQuickNoteNotFound                Code = "quick_note_not_found"
	CodeImprovementTrialNotFound         Code = "improvement_trial_not_found"
	CodeSupplierNotFound                 Code = "supplier_not_found"
	CodeSupplierNameTaken                Code = "supplier_name_taken"
	CodeSupplierDebtOverpaid             Code = "supplier_debt_overpaid"
	CodeSupplierHasDebt                  Code = "supplier_has_debt"
	CodeSupplierPaymentNotFound          Code = "supplier_payment_not_found"
	CodeRecurringTaskNotFound            Code = "recurring_task_not_found"
	CodeRecurringTaskCompletionNotFound  Code = "recurring_task_completion_not_found"
	CodeRecurringTaskNameTaken           Code = "recurring_task_name_taken"
	CodeQuickNoteDone                    Code = "quick_note_done"
	CodeQuickNoteRecordingExists         Code = "quick_note_recording_exists"
	CodeQuickNoteRecordingMissing        Code = "quick_note_recording_missing"
	CodePayRhythmNotSet                  Code = "pay_rhythm_not_set"
	CodeWageEntryExists                  Code = "wage_entry_exists"
	CodeWageEntryNotFound                Code = "wage_entry_not_found"
	CodeHourlyRateExists                 Code = "hourly_rate_exists"
	CodeHourlyRateNotFound               Code = "hourly_rate_not_found"
	CodeGoogleLoginDisabled              Code = "google_login_disabled"
	CodeGoogleTokenInvalid               Code = "google_token_invalid"
	CodeIdentifierInvalid                Code = "identifier_invalid"
	CodeContactRequired                  Code = "contact_required"
	CodePhoneTaken                       Code = "phone_taken"
	CodeLoginFailed                      Code = "login_failed"
	CodeMenuItemComponentConflict        Code = "menu_item_component_conflict"
	CodeMenuItemOptionGroupConflict      Code = "menu_item_option_group_conflict"
	CodeMenuComponentStationConflict     Code = "menu_component_station_conflict"
	CodeMenuComponentInOpenOrder         Code = "menu_component_in_open_order"
	CodeMenuItemNameConflict             Code = "menu_item_name_conflict"
	CodeMenuComponentNameConflict        Code = "menu_component_name_conflict"
	CodeMenuComboUpdateInSalesHours      Code = "menu_combo_update_in_sales_hours"
	CodeMenuComboImageMissing            Code = "menu_combo_image_missing"
	CodeMenuComboPriceInSalesHours       Code = "menu_combo_price_in_sales_hours"
	CodeMenuComboHidden                  Code = "menu_combo_hidden"
	CodeMenuComboNotHidden               Code = "menu_combo_not_hidden"
	CodeMenuComboPriceReviewStale        Code = "menu_combo_price_review_stale"
	CodeMenuComboPriceDecisionNotFound   Code = "menu_combo_price_decision_not_found"
	CodeMenuComboPriceDecisionSuperseded Code = "menu_combo_price_decision_superseded"
	CodeMenuComboNameTaken               Code = "menu_combo_name_taken"
	CodeMenuCategoryNotHidden            Code = "menu_category_not_hidden"
	CodeMenuComboNotFound                Code = "menu_combo_not_found"
	CodeMenuComboItemNotFound            Code = "menu_combo_item_not_found"
	CodeComboPortionsMismatch            Code = "combo_portions_mismatch"
	CodeMenuComboSurchargeInSalesHours   Code = "menu_combo_surcharge_in_sales_hours"
	CodeMenuCategoryNotFound             Code = "menu_category_not_found"
	CodeMenuCategoryHidden               Code = "menu_category_hidden"
	CodeMenuCategoryNameTaken            Code = "menu_category_name_taken"
	CodeMenuItemAlreadyInCategory        Code = "menu_item_already_in_category"
	CodeMenuOrderStale                   Code = "menu_order_stale"
	CodeAssignedTaskGuideNotFound        Code = "assigned_task_guide_not_found"
	CodeAssignedTaskGuideHidden          Code = "assigned_task_guide_hidden"
	CodeAssignedTaskGuideNotText         Code = "assigned_task_guide_not_text"
	CodeAssignedTaskGuideFileMissing     Code = "assigned_task_guide_file_missing"
	CodeFileTooLarge                     Code = "file_too_large"
	CodeMenuItemImageMissing             Code = "menu_item_image_missing"
	CodeTrainingRecordNotFound           Code = "training_record_not_found"
	CodeTrainingRecordHidden             Code = "training_record_hidden"
	CodeTrainingLessonNotFound           Code = "training_lesson_not_found"
	CodeTrainingLessonHidden             Code = "training_lesson_hidden"
	CodeTrainingLessonChanged            Code = "training_lesson_changed"
	CodeStaffReviewPeriodTaken           Code = "staff_review_period_taken"
	CodeStaffReviewNotFound              Code = "staff_review_not_found"
	CodeStaffReviewHidden                Code = "staff_review_hidden"
	CodeStaffNoteNotFound                Code = "staff_note_not_found"
	CodeStaffNoteHidden                  Code = "staff_note_hidden"
	CodeHolidayBonusNotFound             Code = "holiday_bonus_not_found"

	CodeAssignedTaskNotFound    Code = "assigned_task_not_found"
	CodePersonNotFound          Code = "person_not_found"
	CodeAssignedTaskHidden      Code = "assigned_task_hidden"
	CodeAssignedTaskAlreadyDone Code = "assigned_task_already_done"
	CodeAssignedTaskNotDone     Code = "assigned_task_not_done"

	CodeSupplyItemNotFound            Code = "supply_item_not_found"
	CodeSupplyDayEntryNotFound        Code = "supply_day_entry_not_found"
	CodeSupplyItemNameTaken           Code = "supply_item_name_taken"
	CodeSupplyDayEntryAlreadyRecorded Code = "supply_day_entry_already_recorded"
	CodeSupplyItemUnitAlreadySet      Code = "supply_item_unit_already_set"
	CodeSupplyItemStopped             Code = "supply_item_stopped"
	CodeSupplyItemAlreadyLinked       Code = "supply_item_already_linked"

	CodeExpenseItemNotFound       Code = "expense_item_not_found"
	CodeExpenseItemNameTaken      Code = "expense_item_name_taken"
	CodeExpenseCategoryInUse      Code = "expense_category_in_use"
	CodeExpenseItemInUse          Code = "expense_item_in_use"
	CodeExpenseCategoryNotFound   Code = "expense_category_not_found"
	CodeExpenseNotFound           Code = "expense_not_found"
	CodeExpenseCategoryNameTaken  Code = "expense_category_name_taken"
	CodeExpenseItemNotStopped     Code = "expense_item_not_stopped"
	CodeExpenseItemMoveNotAllowed Code = "expense_item_move_not_allowed"

	CodeUsernameTaken           Code = "username_taken"
	CodeEmailTaken              Code = "email_taken"
	CodePasswordTooShort        Code = "password_too_short"
	CodeInvalidCredentials      Code = "invalid_credentials"
	CodeLoginTemporarilyBlocked Code = "login_temporarily_blocked"
	CodeVerificationInvalid     Code = "verification_invalid"
	CodeNoPendingEmail          Code = "no_pending_email"
	CodeVerificationRateLimited Code = "verification_rate_limited"
	CodeResetTokenInvalid       Code = "reset_token_invalid"
	CodeAccountNotPending       Code = "account_not_pending"
	CodeAccountNotActive        Code = "account_not_active"
	CodeAccountNotLocked        Code = "account_not_locked"
	CodeAccountPersonIsOwner    Code = "account_person_is_owner"
	CodeAccountPending          Code = "account_pending"
	CodeAccountNoLoginWay       Code = "account_no_login_way"
	CodePasswordNotSet          Code = "password_not_set"
	CodeGoogleIdentityTaken     Code = "google_identity_taken"
	CodeGoogleLastLoginWay      Code = "google_last_login_way"
	CodeGoogleNotLinked         Code = "google_not_linked"
	CodeCrossOriginWrite        Code = "cross_origin_write"

	CodePaperLedgerMissing          Code = "paper_ledger_missing"
	CodePaperPositionAlreadyEntered Code = "paper_position_already_entered"
	CodeOrderIntakeAlreadyPaused    Code = "order_intake_already_paused"
	CodeOrderIntakeNotPaused        Code = "order_intake_not_paused"
	CodeShopAlreadyBlind            Code = "shop_already_blind"
	CodeShopNotBlind                Code = "shop_not_blind"
	CodeIntakeStateChanged          Code = "intake_state_changed"

	CodeDebtNoteRequired            Code = "debt_note_required"
	CodeOrderHandoverMismatch       Code = "order_handover_mismatch"
	CodeOrderJobsNotServed          Code = "order_jobs_not_served"
	CodePrepaymentBalanceExceeded   Code = "prepayment_balance_exceeded"
	CodeBillNotFound                Code = "bill_not_found"
	CodePrepaymentNotFound          Code = "prepayment_not_found"
	CodeBillHasNoDebt               Code = "bill_has_no_debt"
	CodeDebtAlreadySettled          Code = "debt_already_settled"
	CodeDebtOverpaid                Code = "debt_overpaid"
	CodeOrderNotPrepayable          Code = "order_not_prepayable"
	CodeOrderPrepaymentNotRefunded  Code = "order_prepayment_not_refunded"
	CodePrepaymentAlreadyReceived   Code = "prepayment_already_received"
	CodeOpeningFloatAlreadyDeclared Code = "opening_float_already_declared"
	CodeCashCountAlreadyRecorded    Code = "cash_count_already_recorded"
	CodeSaleDayNotReconciled        Code = "sale_day_not_reconciled"
	CodeSaleDayReconciled           Code = "sale_day_reconciled"
	CodeCashDayIncomplete           Code = "cash_day_incomplete"
	CodeSaleDayAlreadyReconciled    Code = "sale_day_already_reconciled"
	CodeSaleDayClosedUncounted      Code = "sale_day_closed_uncounted"
	CodeCashDayCounted              Code = "cash_day_counted"
	CodePaperLedgerAlreadyDeclared  Code = "paper_ledger_already_declared"
	CodePaperEntriesPending         Code = "paper_entries_pending"
	CodeGapExplanationRequired      Code = "gap_explanation_required"

	CodeStationJobNotFound               Code = "station_job_not_found"
	CodeStationJobTransitionNotAllowed   Code = "station_job_transition_not_allowed"
	CodeProductionBatchNotFound          Code = "production_batch_not_found"
	CodeProductionBatchAlreadyRolledBack Code = "production_batch_already_rolled_back"
	CodeProductionBatchHasDiscardedJobs  Code = "production_batch_has_discarded_jobs"
	CodeProductionBatchHasServedUnits    Code = "production_batch_has_served_units"
	CodeStationJobHasWrongMakeNote       Code = "station_job_has_wrong_make_note"
	CodeTransferSourceNotAvailable       Code = "transfer_source_not_available"
	CodeTransferTargetNotWaiting         Code = "transfer_target_not_waiting"
	CodeWrongMakeNoteNotAllowed          Code = "wrong_make_note_not_allowed"
	CodeWrongMakeNoteNotFound            Code = "wrong_make_note_not_found"
	CodeWrongMakeNoteAlreadyCancelled    Code = "wrong_make_note_already_cancelled"
	CodeServedQuantityExceedsMade        Code = "served_quantity_exceeds_made"

	CodeOrderIntakePaused   Code = "order_intake_paused"
	CodeOutsideSellingHours Code = "outside_selling_hours"
	CodeShopNotSeeingOrders Code = "shop_not_seeing_orders"
	CodeDeliveryJobsNotMade Code = "delivery_jobs_not_made"

	// VDB-12 (ADR-191): bớt món, đổi dấu gói mang về.
	CodeOrderLineNotFound          Code = "order_line_not_found"
	CodeOrderLineNotEditable       Code = "order_line_not_editable"
	CodeOrderLineQuantityChanged   Code = "order_line_quantity_changed"
	CodeOrderLineHasServedPortions Code = "order_line_has_served_portions"
	CodeOrderLineAllServed         Code = "order_line_all_served"
	CodeComboPortionsNotDivisible  Code = "combo_portions_not_divisible"

	CodeSubmissionCodeConflict        Code = "submission_code_conflict"
	CodeDiningTableNeedsCleaning      Code = "dining_table_needs_cleaning"
	CodeDiningTableNotNeedingCleaning Code = "dining_table_not_needing_cleaning"
	CodeSalesOrderNotFound            Code = "sales_order_not_found"
	CodeOrderCallbackNotFound         Code = "order_callback_not_found"
	CodeTableSessionNotFound          Code = "table_session_not_found"
	// T-521 (ADR-173): nhận xét phiên bàn.
	CodeTableSessionFeedbackClosed       Code = "table_session_feedback_closed"
	CodeTableSessionRatingNotFound       Code = "table_session_rating_not_found"
	CodeTableSessionNoteNotFound         Code = "table_session_note_not_found"
	CodeTableSessionRatingAlreadyHidden  Code = "table_session_rating_already_hidden"
	CodeTableSessionNoteAlreadyHidden    Code = "table_session_note_already_hidden"
	CodeOrderTransitionNotAllowed        Code = "order_transition_not_allowed"
	CodeTableSessionTransitionNotAllowed Code = "table_session_transition_not_allowed"
	CodeTableSessionNotFromEarlierDay    Code = "table_session_not_from_earlier_day"
	CodePaymentPartsMismatch             Code = "payment_parts_mismatch"
	CodeDebtorNameMismatch               Code = "debtor_name_mismatch"

	CodeInternalError  Code = "internal_error"
	CodeInvalidRequest Code = "invalid_request"

	// Quyền theo chỗ đứng (P3-05, ADR-085).
	CodeUnauthenticated     Code = "unauthenticated"
	CodeNotOnCounterDuty    Code = "not_on_counter_duty"
	CodeCounterDutyChanged  Code = "counter_duty_changed"
	CodeOwnerOnly           Code = "owner_only"
	CodeQRCodeNotCurrent    Code = "qr_code_not_current"
	CodeDiningTableNotFound Code = "dining_table_not_found"
	CodeQRCodeIssueConflict Code = "qr_code_issue_conflict"

	// Menu và giá (P3-06, I-009 · I-010).
	CodeMenuItemNotFound   Code = "menu_item_not_found"
	CodeMenuOptionNotFound Code = "menu_option_not_found"
	// T-210 — topping: thêm, ẩn, bật lại lựa chọn trong nhóm có sẵn.
	CodeOptionGroupNotFound       Code = "option_group_not_found"
	CodeMenuOptionNameTaken       Code = "menu_option_name_taken"
	CodeMenuOptionHidden          Code = "menu_option_hidden"
	CodeMenuOptionNotHidden       Code = "menu_option_not_hidden"
	CodeMenuOptionIsDefault       Code = "menu_option_is_default"
	CodeMenuComponentNotFound     Code = "menu_component_not_found"
	CodeMenuItemComponentNotFound Code = "menu_item_component_not_found"
	CodeMenuItemNeedsComponent    Code = "menu_item_needs_component"
	CodeMenuItemNeedsOptionGroup  Code = "menu_item_needs_option_group"
	CodeMenuComponentNeedsStation Code = "menu_component_needs_station"
	CodeMenuItemDiscontinued      Code = "menu_item_discontinued"
	CodeMenuItemNotDiscontinued   Code = "menu_item_not_discontinued"
	CodeOptionCombinationInvalid  Code = "option_combination_invalid"
)

// statusOf là x-http-status của ErrorCode.
var statusOf = map[Code]int{
	CodeFavouriteLineNotFound:            404,
	CodeFavouriteSetNotFound:             404,
	CodeFavouriteLimitReached:            422,
	CodeDeliveryAddressLimitReached:      422,
	CodeDeliveryAddressNotFound:          404,
	CodeLeaveDateInPast:                  422,
	CodeLeaveNoticeDayTaken:              409,
	CodeLeaveDayAttendanceTicked:         409,
	CodeLeaveNoticeNotFound:              404,
	CodeLeaveNoticeCancelClosed:          422,
	CodeArrivalNoticeNotFound:            404,
	CodeArrivalNoticeReplaced:            409,
	CodeMessageRecipientInvalid:          422,
	CodeStationMessageNotFound:           404,
	CodeQuickReminderNotFound:            404,
	CodeQuickNoteNotFound:                404,
	CodeImprovementTrialNotFound:         404,
	CodeSupplierNotFound:                 404,
	CodeSupplierNameTaken:                409,
	CodeSupplierDebtOverpaid:             409,
	CodeSupplierHasDebt:                  409,
	CodeSupplierPaymentNotFound:          404,
	CodeRecurringTaskNotFound:            404,
	CodeRecurringTaskCompletionNotFound:  404,
	CodeRecurringTaskNameTaken:           409,
	CodeQuickNoteDone:                    409,
	CodeQuickNoteRecordingExists:         409,
	CodeQuickNoteRecordingMissing:        404,
	CodePayRhythmNotSet:                  409,
	CodeWageEntryExists:                  409,
	CodeWageEntryNotFound:                404,
	CodeHourlyRateExists:                 409,
	CodeHourlyRateNotFound:               404,
	CodeGoogleLoginDisabled:              503,
	CodeGoogleTokenInvalid:               401,
	CodeIdentifierInvalid:                400,
	CodeContactRequired:                  400,
	CodePhoneTaken:                       409,
	CodeLoginFailed:                      401,
	CodeMenuComboUpdateInSalesHours:      409,
	CodeMenuComboImageMissing:            404,
	CodeMenuComboPriceInSalesHours:       409,
	CodeMenuComboHidden:                  409,
	CodeMenuComboNotHidden:               409,
	CodeMenuComboPriceReviewStale:        409,
	CodeMenuComboPriceDecisionNotFound:   404,
	CodeMenuComboPriceDecisionSuperseded: 409,
	CodeMenuComboNameTaken:               409,
	CodeMenuCategoryNotHidden:            409,
	CodeMenuComboNotFound:                404,
	CodeMenuComboItemNotFound:            404,
	CodeComboPortionsMismatch:            422,
	CodeMenuComboSurchargeInSalesHours:   409,
	CodeMenuCategoryNotFound:             404,
	CodeMenuCategoryHidden:               409,
	CodeMenuItemNameConflict:             409,
	CodeMenuComponentNameConflict:        409,
	CodeMenuItemComponentConflict:        409,
	CodeMenuItemOptionGroupConflict:      409,
	CodeMenuComponentStationConflict:     409,
	CodeMenuComponentInOpenOrder:         409,
	CodeMenuCategoryNameTaken:            409,
	CodeMenuItemAlreadyInCategory:        409,
	CodeMenuOrderStale:                   409,
	CodeAssignedTaskGuideNotFound:        404,
	CodeAssignedTaskGuideHidden:          409,
	CodeAssignedTaskGuideNotText:         409,
	CodeAssignedTaskGuideFileMissing:     404,
	CodeFileTooLarge:                     413,
	CodeMenuItemImageMissing:             404,
	CodeAttendanceDayAlreadyTicked:       409,
	CodeAttendanceDayOnLeave:             409,
	CodeAttendanceDayNotLive:             409,
	CodeAttendanceDayNotFound:            404,
	CodeTrainingRecordNotFound:           404,
	CodeTrainingRecordHidden:             409,
	CodeTrainingLessonNotFound:           404,
	CodeTrainingLessonHidden:             409,
	CodeTrainingLessonChanged:            409,
	CodeStaffReviewPeriodTaken:           409,
	CodeStaffReviewNotFound:              404,
	CodeStaffReviewHidden:                409,
	CodeStaffNoteNotFound:                404,
	CodeStaffNoteHidden:                  409,
	CodeHolidayBonusNotFound:             404,

	CodeAssignedTaskNotFound:          404,
	CodePersonNotFound:                404,
	CodeAssignedTaskHidden:            409,
	CodeAssignedTaskAlreadyDone:       409,
	CodeAssignedTaskNotDone:           409,
	CodeExpenseItemNotFound:           404,
	CodeExpenseItemNameTaken:          409,
	CodeExpenseCategoryInUse:          409,
	CodeExpenseItemInUse:              409,
	CodeExpenseCategoryNotFound:       404,
	CodeSupplyItemNotFound:            404,
	CodeSupplyDayEntryNotFound:        404,
	CodeSupplyItemNameTaken:           409,
	CodeSupplyDayEntryAlreadyRecorded: 409,
	CodeSupplyItemUnitAlreadySet:      409,
	CodeExpenseNotFound:               404,
	CodeExpenseCategoryNameTaken:      409,
	CodeSupplyItemStopped:             409,
	CodeSupplyItemAlreadyLinked:       409,
	CodeExpenseItemNotStopped:         409,
	CodeExpenseItemMoveNotAllowed:     409,

	CodeUsernameTaken:           409,
	CodeEmailTaken:              409,
	CodePasswordTooShort:        400,
	CodeInvalidCredentials:      401,
	CodeLoginTemporarilyBlocked: 429,
	CodeResetTokenInvalid:       400,
	CodeVerificationInvalid:     400,
	CodeNoPendingEmail:          409,
	CodeVerificationRateLimited: 429,
	CodeAccountNotPending:       409,
	CodeAccountNotActive:        409,
	CodeAccountNotLocked:        409,
	CodeAccountPersonIsOwner:    409,
	CodeAccountPending:          409,
	CodeAccountNoLoginWay:       409,
	CodePasswordNotSet:          409,
	CodeGoogleIdentityTaken:     409,
	CodeGoogleLastLoginWay:      409,
	CodeGoogleNotLinked:         409,
	CodeCrossOriginWrite:        403,

	CodePaperLedgerMissing:          409,
	CodePaperPositionAlreadyEntered: 409,
	CodeOrderIntakeAlreadyPaused:    409,
	CodeOrderIntakeNotPaused:        409,
	CodeShopAlreadyBlind:            409,
	CodeShopNotBlind:                409,
	CodeIntakeStateChanged:          409,

	CodeDebtNoteRequired:            422,
	CodeOrderHandoverMismatch:       409,
	CodeOrderJobsNotServed:          409,
	CodePrepaymentBalanceExceeded:   409,
	CodeBillNotFound:                404,
	CodePrepaymentNotFound:          404,
	CodeBillHasNoDebt:               409,
	CodeDebtAlreadySettled:          409,
	CodeDebtOverpaid:                409,
	CodeOrderNotPrepayable:          409,
	CodeOrderPrepaymentNotRefunded:  409,
	CodePrepaymentAlreadyReceived:   409,
	CodeOpeningFloatAlreadyDeclared: 409,
	CodeCashCountAlreadyRecorded:    409,
	CodeSaleDayNotReconciled:        409,
	CodeSaleDayReconciled:           409,
	CodeCashDayIncomplete:           409,
	CodeSaleDayAlreadyReconciled:    409,
	CodeSaleDayClosedUncounted:      409,
	CodeCashDayCounted:              409,
	CodePaperEntriesPending:         409,
	CodePaperLedgerAlreadyDeclared:  409,
	CodeGapExplanationRequired:      422,

	CodeStationJobNotFound:               404,
	CodeStationJobTransitionNotAllowed:   409,
	CodeProductionBatchNotFound:          404,
	CodeProductionBatchAlreadyRolledBack: 409,
	CodeProductionBatchHasDiscardedJobs:  409,
	CodeProductionBatchHasServedUnits:    409,
	CodeStationJobHasWrongMakeNote:       409,
	CodeTransferSourceNotAvailable:       409,
	CodeTransferTargetNotWaiting:         409,
	CodeWrongMakeNoteNotAllowed:          409,
	CodeWrongMakeNoteNotFound:            404,
	CodeWrongMakeNoteAlreadyCancelled:    409,
	CodeServedQuantityExceedsMade:        409,

	CodeOrderIntakePaused:   409,
	CodeOutsideSellingHours: 409,
	CodeShopNotSeeingOrders: 409,
	CodeDeliveryJobsNotMade: 409,

	CodeSubmissionCodeConflict:           409,
	CodeDiningTableNeedsCleaning:         409,
	CodeDiningTableNotNeedingCleaning:    409,
	CodeSalesOrderNotFound:               404,
	CodeOrderCallbackNotFound:            404,
	CodeTableSessionNotFound:             404,
	CodeOrderLineNotFound:                404,
	CodeOrderLineNotEditable:             409,
	CodeOrderLineQuantityChanged:         409,
	CodeOrderLineHasServedPortions:       409,
	CodeOrderLineAllServed:               409,
	CodeComboPortionsNotDivisible:        409,
	CodeTableSessionFeedbackClosed:       409,
	CodeTableSessionRatingNotFound:       404,
	CodeTableSessionNoteNotFound:         404,
	CodeTableSessionRatingAlreadyHidden:  409,
	CodeTableSessionNoteAlreadyHidden:    409,
	CodeOrderTransitionNotAllowed:        409,
	CodeTableSessionTransitionNotAllowed: 409,
	CodeTableSessionNotFromEarlierDay:    409,
	CodePaymentPartsMismatch:             422,
	CodeDebtorNameMismatch:               422,

	CodeInternalError:             500,
	CodeInvalidRequest:            400,
	CodeUnauthenticated:           401,
	CodeNotOnCounterDuty:          403,
	CodeCounterDutyChanged:        409,
	CodeOwnerOnly:                 403,
	CodeQRCodeNotCurrent:          404,
	CodeDiningTableNotFound:       404,
	CodeQRCodeIssueConflict:       409,
	CodeMenuItemNotFound:          404,
	CodeMenuOptionNotFound:        404,
	CodeOptionGroupNotFound:       404,
	CodeMenuOptionNameTaken:       409,
	CodeMenuOptionHidden:          409,
	CodeMenuOptionNotHidden:       409,
	CodeMenuOptionIsDefault:       409,
	CodeMenuComponentNotFound:     404,
	CodeMenuItemComponentNotFound: 404,
	CodeMenuItemNeedsComponent:    409,
	CodeMenuItemNeedsOptionGroup:  409,
	CodeMenuComponentNeedsStation: 409,
	CodeMenuItemDiscontinued:      409,
	CodeMenuItemNotDiscontinued:   409,
	CodeOptionCombinationInvalid:  422,
}

// constraintCodes giữ đúng các dòng của x-constraint-errors mang mã công khai. Tên vắng mặt ở đây —
// internal, unreviewed hay chưa từng thấy — là lỗi hệ thống chung, không bao giờ là ghi thành công
// (ADR-082 điểm 5.3).
var constraintCodes = map[string]Code{
	"sales_order_urgency_order_state_check": CodeOrderTransitionNotAllowed,
	// T-432 (ADR-155): trần độ dài chữ người gõ.
	"account_email_length_check":                       CodeInvalidRequest,
	"account_requested_display_name_length_check":      CodeInvalidRequest,
	"account_rejection_reason_check":                   CodeInvalidRequest,
	"account_rejection_reason_length_check":            CodeInvalidRequest,
	"assigned_task_content_length_check":               CodeInvalidRequest,
	"assigned_task_guide_body_length_check":            CodeInvalidRequest,
	"attendance_day_cancel_note_length_check":          CodeInvalidRequest,
	"bill_debt_note_length_check":                      CodeInvalidRequest,
	"bill_debtor_name_length_check":                    CodeInvalidRequest,
	"bill_discount_customer_name_length_check":         CodeInvalidRequest,
	"customer_account_display_name_length_check":       CodeInvalidRequest,
	"customer_account_email_length_check":              CodeInvalidRequest,
	"customer_account_pending_email_length_check":      CodeInvalidRequest,
	"customer_email_verification_email_length_check":   CodeInvalidRequest,
	"dining_table_label_length_check":                  CodeInvalidRequest,
	"expense_category_name_length_check":               CodeInvalidRequest,
	"expense_item_name_length_check":                   CodeInvalidRequest,
	"menu_category_name_length_check":                  CodeInvalidRequest,
	"menu_combo_name_length_check":                     CodeInvalidRequest,
	"menu_component_name_length_check":                 CodeInvalidRequest,
	"menu_item_name_length_check":                      CodeInvalidRequest,
	"menu_option_name_length_check":                    CodeInvalidRequest,
	"option_group_name_length_check":                   CodeInvalidRequest,
	"order_line_item_name_length_check":                CodeInvalidRequest,
	"order_line_component_component_name_length_check": CodeInvalidRequest,
	"order_line_option_option_group_name_length_check": CodeInvalidRequest,
	"order_line_option_option_name_length_check":       CodeInvalidRequest,
	"person_display_name_length_check":                 CodeInvalidRequest,
	"reconciled_day_gap_explanation_length_check":      CodeInvalidRequest,
	"reconciled_day_reopening_reason_length_check":     CodeInvalidRequest,
	"record_revision_reason_length_check":              CodeInvalidRequest,
	"refund_reason_length_check":                       CodeInvalidRequest,
	"sales_order_contact_note_length_check":            CodeInvalidRequest,
	"sales_order_customer_name_length_check":           CodeInvalidRequest,
	"sales_order_customer_phone_length_check":          CodeInvalidRequest,
	"sales_order_delivery_address_length_check":        CodeInvalidRequest,
	"staff_note_body_length_check":                     CodeInvalidRequest,
	"staff_review_remark_length_check":                 CodeInvalidRequest,
	"supply_item_name_length_check":                    CodeInvalidRequest,
	"supply_item_purchase_unit_length_check":           CodeInvalidRequest,
	"training_record_remark_length_check":              CodeInvalidRequest,
	"wrong_make_note_note_length_check":                CodeInvalidRequest,
	"staff_review_one_live_per_worker_period_key":      CodeStaffReviewPeriodTaken,
	"staff_review_worker_person_fkey":                  CodePersonNotFound,
	"staff_review_period_code_check":                   CodeInvalidRequest,
	"staff_review_period_start_check":                  CodeInvalidRequest,
	"staff_review_rating_code_check":                   CodeInvalidRequest,
	"staff_review_remark_check":                        CodeInvalidRequest,
	"staff_note_worker_person_fkey":                    CodePersonNotFound,
	"staff_note_body_check":                            CodeInvalidRequest,
	"attendance_day_on_leave_check":                    CodeAttendanceDayOnLeave,
	"attendance_day_one_live_per_worker_day_key":       CodeAttendanceDayAlreadyTicked,
	"attendance_day_worker_person_fkey":                CodePersonNotFound,

	"customer_favourite_line_limit_check":      CodeFavouriteLimitReached,
	"customer_favourite_set_limit_check":       CodeFavouriteLimitReached,
	"leave_notice_not_past_check":              CodeLeaveDateInPast,
	"leave_notice_one_live_per_person_day_key": CodeLeaveNoticeDayTaken,
	"leave_notice_attendance_ticked_check":     CodeLeaveDayAttendanceTicked,
	"leave_notice_cancel_allowed_check":        CodeLeaveNoticeCancelClosed,
	"leave_notice_person_submission_code_key":  CodeSubmissionCodeConflict,
	"arrival_notice_submission_code_key":       CodeSubmissionCodeConflict,
	"arrival_notice_submission_code_check":     CodeInvalidRequest,
	// QLN-03 (ADR-162): ghi thêm thời tiết sai hình.
	"weather_day_note_check": CodeInvalidRequest,
	// QLN-04 (ADR-163): câu nhắc nhanh — cửa kiểm chữ và dấu trước khi ghi; dấu trùng là lần gửi lại.
	"quick_reminder_body_check":                 CodeInvalidRequest,
	"quick_reminder_send_submission_code_check": CodeInvalidRequest,
	"quick_reminder_send_submission_code_key":   CodeSubmissionCodeConflict,
	// QLN-05 (ADR-164): ghi nhanh — cửa kiểm chữ trước khi ghi.
	"quick_note_body_check": CodeInvalidRequest,
	// TKY-13 (ADR-186): sổ bài học — cửa kiểm hình và dấu trước khi ghi; món không có do khoá ngoại bắt.
	"improvement_trial_body_check":            CodeInvalidRequest,
	"improvement_trial_metric_check":          CodeInvalidRequest,
	"improvement_trial_dish_check":            CodeInvalidRequest,
	"improvement_trial_fix_check":             CodeInvalidRequest,
	"improvement_trial_submission_code_check": CodeInvalidRequest,
	"improvement_trial_submission_code_key":   CodeSubmissionCodeConflict,
	"improvement_trial_menu_item_fkey":        CodeMenuItemNotFound,
	"improvement_trial_menu_combo_fkey":       CodeMenuComboNotFound,
	// TKY-20 (ADR-187 điểm 6): việc định kỳ — cửa kiểm hình trước; tên trùng do chỉ mục duy nhất bắt.
	"supplier_name_check":                        CodeInvalidRequest,
	"supplier_name_key":                          CodeSupplierNameTaken,
	"supplier_not_hidden_check":                  CodeSupplierNotFound,
	"supplier_debt_not_overpaid_check":           CodeSupplierDebtOverpaid,
	"supplier_hidden_without_debt_check":         CodeSupplierHasDebt,
	"supplier_payment_supplier_fkey":             CodeSupplierNotFound,
	"supplier_payment_not_future_check":          CodeInvalidRequest,
	"expense_supplier_fkey":                      CodeSupplierNotFound,
	"expense_document_no_check":                  CodeInvalidRequest,
	"expense_credit_has_supplier_check":          CodeInvalidRequest,
	"expense_credit_not_monthly_check":           CodeInvalidRequest,
	"recurring_task_name_check":                  CodeInvalidRequest,
	"recurring_task_interval_check":              CodeInvalidRequest,
	"recurring_task_name_key":                    CodeRecurringTaskNameTaken,
	"recurring_task_completion_not_future_check": CodeInvalidRequest,
	// T-521 (ADR-173): nhận xét phiên bàn — cửa xét hình trước; ẩn lại do trigger từ chối.
	"table_session_note_body_length_check":               CodeInvalidRequest,
	"table_session_note_body_not_blank_check":            CodeInvalidRequest,
	"table_session_note_hidden_reason_length_check":      CodeInvalidRequest,
	"table_session_note_hidden_reason_not_blank_check":   CodeInvalidRequest,
	"table_session_rating_hidden_reason_length_check":    CodeInvalidRequest,
	"table_session_rating_hidden_reason_not_blank_check": CodeInvalidRequest,
	"table_session_rating_device_key_shape_check":        CodeInvalidRequest,
	"table_session_rating_stars_check":                   CodeInvalidRequest,
	"table_session_note_hidden_final_check":              CodeTableSessionNoteAlreadyHidden,
	"sales_order_seating_from_key":                       CodeOrderTransitionNotAllowed,
	"order_line_cut_within_ordered_check":                CodeOrderLineQuantityChanged,
	"order_line_cut_submission_line_key":                 CodeSubmissionCodeConflict,
	"table_session_rating_hidden_final_check":            CodeTableSessionRatingAlreadyHidden,
	// QLN-08 (ADR-167): ghi âm — mỗi ghi chú một tệp; khoá tệp và cỡ do cửa đặt.
	"quick_note_recording_one_per_note_key": CodeQuickNoteRecordingExists,
	// QLN-06 (ADR-166): nhịp trả và sổ tiền công — cửa kiểm trước, còn lại để database giữ hoặc trả mã riêng.
	"person_pay_rhythm_check":          CodeInvalidRequest,
	"wage_entry_positive_amount_check": CodeInvalidRequest,
	"wage_entry_one_live_key":          CodeWageEntryExists,
	"wage_entry_worker_person_fkey":    CodePersonNotFound,
	// TQ3-19 (ADR-182): giờ hẹn về, giờ thực về, mức mỗi giờ.
	"arrival_notice_leave_after_arrive_check": CodeInvalidRequest,
	"attendance_day_left_after_arrived_check": CodeInvalidRequest,
	"attendance_day_left_at_live_check":       CodeAttendanceDayNotLive,
	"hourly_rate_one_live_key":                CodeHourlyRateExists,
	"hourly_rate_positive_amount_check":       CodeInvalidRequest,
	"hourly_rate_worker_person_fkey":          CodePersonNotFound,
	"arrival_notice_worker_person_fkey":       CodePersonNotFound,
	"arrival_notice_confirm_live_check":       CodeArrivalNoticeReplaced,
	"station_message_submission_code_key":     CodeSubmissionCodeConflict,
	"account_contact_check":                   CodeContactRequired,
	"account_phone_check":                     CodeIdentifierInvalid,
	"account_phone_key":                       CodePhoneTaken,
	"customer_account_contact_check":          CodeContactRequired,
	"customer_account_phone_check":            CodeIdentifierInvalid,
	"customer_account_phone_key":              CodePhoneTaken,
	"customer_account_email_check":            CodeIdentifierInvalid,
	"customer_account_email_key":              CodeEmailTaken,
	"customer_account_display_name_check":     CodeInvalidRequest,

	"production_batch_no_discarded_jobs_check":         CodeProductionBatchHasDiscardedJobs,
	"daily_minimum_banh_positive_check":                CodeInvalidRequest,
	"daily_minimum_workers_positive_check":             CodeInvalidRequest,
	"workers_present_declaration_count_positive_check": CodeInvalidRequest,
	"menu_item_name_key":                               CodeMenuItemNameConflict,
	"menu_option_name_in_group_key":                    CodeMenuOptionNameTaken,
	"menu_option_name_not_blank_check":                 CodeInvalidRequest,
	"menu_option_surcharge_non_negative_check":         CodeInvalidRequest,
	"menu_item_component_once_key":                     CodeMenuItemComponentConflict,
	"menu_item_option_group_once_key":                  CodeMenuItemOptionGroupConflict,
	"menu_component_station_once_key":                  CodeMenuComponentStationConflict,
	"menu_component_name_key":                          CodeMenuComponentNameConflict,
	"menu_item_active_component_check":                 CodeMenuItemNeedsComponent,
	"menu_component_active_station_check":              CodeMenuComponentNeedsStation,
	"menu_item_name_not_blank_check":                   CodeInvalidRequest,
	"menu_component_name_not_blank_check":              CodeInvalidRequest,
	"menu_component_base_price_non_negative_check":     CodeInvalidRequest,
	"menu_item_component_quantity_positive_check":      CodeInvalidRequest,
	"menu_combo_item_menu_item_fkey":                   CodeMenuItemNotFound,
	"menu_category_active_name_key":                    CodeMenuCategoryNameTaken,
	"menu_combo_active_name_key":                       CodeMenuComboNameTaken,
	"menu_combo_price_decision_undone_once_key":        CodeMenuComboPriceDecisionSuperseded,
	"menu_item_category_menu_category_fkey":            CodeMenuCategoryNotFound,
	"menu_item_category_menu_item_fkey":                CodeMenuItemNotFound,
	"assigned_task_guide_assigned_task_fkey":           CodeAssignedTaskNotFound,
	"training_record_trainee_person_fkey":              CodePersonNotFound,
	// DTN-01 (ADR-189): bài học — cửa kiểm hình trước.
	"training_lesson_section_code_check":              CodeInvalidRequest,
	"training_lesson_name_not_blank_check":            CodeInvalidRequest,
	"training_lesson_name_length_check":               CodeInvalidRequest,
	"training_lesson_steps_not_blank_check":           CodeInvalidRequest,
	"training_lesson_steps_length_check":              CodeInvalidRequest,
	"training_lesson_pass_criteria_not_blank_check":   CodeInvalidRequest,
	"training_lesson_pass_criteria_length_check":      CodeInvalidRequest,
	"training_lesson_common_mistakes_not_blank_check": CodeInvalidRequest,
	"training_lesson_common_mistakes_length_check":    CodeInvalidRequest,
	"training_lesson_youtube_code_check":              CodeInvalidRequest,
	"training_lesson_submission_code_check":           CodeInvalidRequest,
	"training_lesson_submission_code_key":             CodeSubmissionCodeConflict,
	// DTN-02: ghi nhận gắn bài, phần chọn thêm — cửa kiểm trước.
	"training_record_lesson_has_rating_check":         CodeInvalidRequest,
	"training_record_lesson_not_yet_has_remark_check": CodeInvalidRequest,
	"training_record_submission_code_check":           CodeInvalidRequest,
	"training_record_submission_code_key":             CodeSubmissionCodeConflict,
	"training_record_training_lesson_fkey":            CodeTrainingLessonNotFound,
	"training_section_choice_section_code_check":      CodeInvalidRequest,
	"assigned_task_assignee_person_fkey":              CodePersonNotFound,
	"assigned_task_training_lesson_fkey":              CodeTrainingLessonNotFound,
	"assigned_task_mark_assigned_task_fkey":           CodeAssignedTaskNotFound,
	"supply_item_reminder_ratio_range_check":          CodeInvalidRequest,
	"supply_item_target_days_positive_check":          CodeInvalidRequest,
	"supply_item_name_key":                            CodeSupplyItemNameTaken,
	"supply_day_entry_one_kind_per_item_day_key":      CodeSupplyDayEntryAlreadyRecorded,
	"supply_day_entry_supply_item_fkey":               CodeSupplyItemNotFound,
	"expense_item_name_key":                           CodeExpenseItemNameTaken,
	"expense_item_fkey":                               CodeExpenseItemNotFound,
	"expense_category_name_key":                       CodeExpenseCategoryNameTaken,
	"expense_category_fkey":                           CodeExpenseCategoryNotFound,
	"expense_item_supply_item_key":                    CodeSupplyItemAlreadyLinked,
	"supply_day_entry_supply_item_stopped_check":      CodeSupplyItemStopped,

	"account_username_key":                           CodeUsernameTaken,
	"account_email_key":                              CodeEmailTaken,
	"account_google_identity_account_key":            CodeGoogleIdentityTaken,
	"account_google_identity_sub_key":                CodeGoogleIdentityTaken,
	"account_google_identity_release_last_way_check": CodeGoogleLastLoginWay,
	"account_username_check":                         CodeInvalidRequest,
	"account_email_check":                            CodeInvalidRequest,
	"account_requested_display_name_check":           CodeInvalidRequest,
	"account_person_key":                             CodeInvalidRequest,
	"account_person_fkey":                            CodeInvalidRequest,

	"bill_paper_position_key":                      CodePaperPositionAlreadyEntered,
	"order_intake_pause_one_at_a_time_excl":        CodeOrderIntakeAlreadyPaused,
	"shop_blind_spell_one_at_a_time_excl":          CodeShopAlreadyBlind,
	"order_intake_pause_ended_after_started_check": CodeIntakeStateChanged,
	"shop_blind_spell_ended_after_started_check":   CodeIntakeStateChanged,

	"paper_ledger_one_per_day_key":           CodePaperLedgerAlreadyDeclared,
	"counter_duty_one_at_a_time_excl":        CodeCounterDutyChanged,
	"counter_duty_ended_after_started_check": CodeCounterDutyChanged,
	"bill_standalone_debt_note_check":        CodeDebtNoteRequired,
	"reconciled_day_gap_explained_check":     CodeGapExplanationRequired,
	"prepayment_use_balance_check":           CodePrepaymentBalanceExceeded,
	"prepayment_one_per_order_key":           CodePrepaymentAlreadyReceived,
	"opening_float_one_per_day_key":          CodeOpeningFloatAlreadyDeclared,
	"cash_count_one_per_day_key":             CodeCashCountAlreadyRecorded,
	"reconciled_day_one_per_day_key":         CodeSaleDayAlreadyReconciled,
	// TKY-18 (ADR-187): đóng ngày không đếm két — cửa xét trước dưới khoá ngày.
	"uncounted_day_one_per_day_key":                  CodeSaleDayClosedUncounted,
	"uncounted_day_no_cash_count_check":              CodeCashDayCounted,
	"uncounted_day_past_check":                       CodeInvalidRequest,
	"uncounted_day_reason_check":                     CodeInvalidRequest,
	"uncounted_day_reason_length_check":              CodeInvalidRequest,
	"debt_collection_amounts_check":                  CodeDebtOverpaid,
	"cash_count_reconciled_day_locked_check":         CodeSaleDayReconciled,
	"cash_count_line_reconciled_day_locked_check":    CodeSaleDayReconciled,
	"opening_float_reconciled_day_locked_check":      CodeSaleDayReconciled,
	"opening_float_line_reconciled_day_locked_check": CodeSaleDayReconciled,
	"reconciled_day_cash_count_fkey":                 CodeCashDayIncomplete,
	"reconciled_day_cash_count_has_lines_check":      CodeCashDayIncomplete,
	"reconciled_day_opening_float_fkey":              CodeCashDayIncomplete,
	"reconciled_day_opening_float_has_lines_check":   CodeCashDayIncomplete,

	"wrong_make_note_live_station_job_fkey": CodeStationJobHasWrongMakeNote,
	"wrong_make_note_live_key":              CodeStationJobHasWrongMakeNote,
	"wrong_make_note_cancelled_order_fkey":  CodeWrongMakeNoteNotAllowed,
	"bill_discount_not_negative_check":      CodeInvalidRequest,
	"bill_discount_customer_name_check":     CodeInvalidRequest,
	"bill_paid_earlier_check":               CodeInvalidRequest,
	"bill_parts_equal_due_check":            CodePaymentPartsMismatch,
	"bill_debtor_iff_debt_check":            CodeDebtorNameMismatch,
	"qr_code_dining_table_fkey":             CodeDiningTableNotFound,
	"qr_code_one_current_per_table_key":     CodeQRCodeIssueConflict,
	// Lần đổi bắt đầu trước mà ghi sau một lần đổi khác: now() của nó sớm hơn mốc cấp của mã
	// vừa sinh, nên "thay trước lúc cấp" bị từ chối — cùng một ca chen nhau.
	"qr_code_replaced_after_issued_check": CodeQRCodeIssueConflict,

	// TKK-02 (ADR-156 điểm 8): sổ địa chỉ giao. Cửa đã kiểm trước; các tên này chỉ dịch khi lọt qua.
	"customer_delivery_address_limit_check":                 CodeDeliveryAddressLimitReached,
	"customer_delivery_address_label_check":                 CodeInvalidRequest,
	"customer_delivery_address_label_length_check":          CodeInvalidRequest,
	"customer_delivery_address_recipient_name_check":        CodeInvalidRequest,
	"customer_delivery_address_recipient_name_length_check": CodeInvalidRequest,
	"customer_delivery_address_address_check":               CodeInvalidRequest,
	"customer_delivery_address_address_length_check":        CodeInvalidRequest,
	"customer_delivery_address_recipient_phone_check":       CodeIdentifierInvalid,
}

// Error là hình lỗi chung trên dây (schema Error của hợp đồng).
type Error struct {
	Code  Code   `json:"code"`
	Field string `json:"field,omitempty"`
}

// Error cho Error đi qua đường lỗi của Go (errors.As) từ cửa tới chỗ gửi.
func (e Error) Error() string {
	if e.Field != "" {
		return string(e.Code) + ": " + e.Field
	}
	return string(e.Code)
}

// Status trả status HTTP của mã theo hợp đồng.
func (e Error) Status() int {
	if s, ok := statusOf[e.Code]; ok {
		return s
	}
	return statusOf[CodeInternalError]
}

// FromDB dịch một lời từ chối của database qua TÊN của nó (QC-10), không qua chữ của câu báo lỗi.
// Tên trả về là để cửa ghi lại; nó và câu nguyên văn của database không tới người dùng.
func FromDB(err error) (Error, string) {
	var pg *pgconn.PgError
	if !errors.As(err, &pg) {
		return Error{Code: CodeInternalError}, ""
	}
	if code, ok := constraintCodes[pg.ConstraintName]; ok {
		return Error{Code: code}, pg.ConstraintName
	}
	return Error{Code: CodeInternalError}, pg.ConstraintName
}

// Write gửi lỗi theo hình chung, với status của mã.
func Write(w http.ResponseWriter, e Error) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(e.Status())
	_ = json.NewEncoder(w).Encode(e)
}
