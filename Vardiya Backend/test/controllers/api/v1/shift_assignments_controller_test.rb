require "test_helper"

class Api::V1::ShiftAssignmentsControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get api_v1_shift_assignments_index_url
    assert_response :success
  end

  test "should get show" do
    get api_v1_shift_assignments_show_url
    assert_response :success
  end

  test "should get create" do
    get api_v1_shift_assignments_create_url
    assert_response :success
  end

  test "should get update" do
    get api_v1_shift_assignments_update_url
    assert_response :success
  end

  test "should get destroy" do
    get api_v1_shift_assignments_destroy_url
    assert_response :success
  end

  test "should get assign" do
    get api_v1_shift_assignments_assign_url
    assert_response :success
  end

  test "should get confirm" do
    get api_v1_shift_assignments_confirm_url
    assert_response :success
  end

  test "should get cancel" do
    get api_v1_shift_assignments_cancel_url
    assert_response :success
  end
end
